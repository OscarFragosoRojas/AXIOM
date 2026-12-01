"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import {
  members,
  tasks,
  weeklySyncs,
  type TaskCategory,
  type TaskOrigin,
  type TaskPriority,
  type TaskStatus,
} from "@/db/schema";
import type { MemberSummary } from "./projects";

export interface TaskItem {
  id: number;
  projectId: number;
  taskNumber: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  originType: TaskOrigin;
  weeklySyncId: number | null;
  weeklySyncSessionNumber: number | null;
  commitmentQuote: string | null;
  assigneeId: number | null;
  assignee: MemberSummary | null;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface TaskFilters {
  status?: TaskStatus | "all";
  category?: TaskCategory | "all";
  originType?: TaskOrigin | "all";
  search?: string;
}

export async function listProjectTasks(
  projectId: number,
  filters?: TaskFilters,
): Promise<TaskItem[]> {
  const db = getDb();

  const conditions: SQL[] = [eq(tasks.projectId, projectId)];

  if (filters?.status && filters.status !== "all") {
    conditions.push(eq(tasks.status, filters.status));
  }
  if (filters?.category && filters.category !== "all") {
    conditions.push(eq(tasks.category, filters.category));
  }
  if (filters?.originType && filters.originType !== "all") {
    conditions.push(eq(tasks.originType, filters.originType));
  }
  const searchTerm = filters?.search?.trim();
  if (searchTerm) {
    const pattern = `%${searchTerm}%`;
    const searchCond = or(
      ilike(tasks.title, pattern),
      ilike(tasks.description, pattern),
    );
    if (searchCond) conditions.push(searchCond);
  }

  const [taskRows, memberRows, syncRows] = await Promise.all([
    db
      .select()
      .from(tasks)
      .where(and(...conditions))
      .orderBy(asc(tasks.taskNumber)),
    db.select().from(members),
    db
      .select({
        id: weeklySyncs.id,
        sessionNumber: weeklySyncs.sessionNumber,
      })
      .from(weeklySyncs)
      .where(eq(weeklySyncs.projectId, projectId)),
  ]);

  const memberMap = new Map<number, MemberSummary>(
    memberRows.map((m) => [
      m.id,
      {
        id: m.id,
        name: m.name,
        email: m.email,
        roleTitle: m.roleTitle,
        initials: m.initials,
      },
    ]),
  );

  const syncSessionMap = new Map<number, number>(
    syncRows.map((s) => [s.id, s.sessionNumber]),
  );

  return taskRows.map((row) => ({
    id: row.id,
    projectId: row.projectId,
    taskNumber: row.taskNumber,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    category: row.category,
    originType: row.originType,
    weeklySyncId: row.weeklySyncId,
    weeklySyncSessionNumber: row.weeklySyncId
      ? (syncSessionMap.get(row.weeklySyncId) ?? null)
      : null,
    commitmentQuote: row.commitmentQuote,
    assigneeId: row.assigneeId,
    assignee: row.assigneeId ? (memberMap.get(row.assigneeId) ?? null) : null,
    dueDate: row.dueDate ? row.dueDate.toISOString() : null,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function createTaskAction(input: {
  projectId: number;
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  category?: TaskCategory;
  assigneeId?: number | null;
  dueDate?: string | null;
  weeklySyncId?: number | null;
  commitmentQuote?: string | null;
}): Promise<{ ok: true; task: TaskItem } | { ok: false; error: string }> {
  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: "Task title is required." };
  }

  const db = getDb();

  let resolvedWeeklySyncId: number | null = null;
  if (input.weeklySyncId) {
    const [sync] = await db
      .select({ id: weeklySyncs.id })
      .from(weeklySyncs)
      .where(
        and(
          eq(weeklySyncs.id, input.weeklySyncId),
          eq(weeklySyncs.projectId, input.projectId),
        ),
      )
      .limit(1);

    if (!sync) {
      return {
        ok: false,
        error: "Selected Weekly Sync session does not belong to this project.",
      };
    }
    resolvedWeeklySyncId = sync.id;
  }

  const originType: TaskOrigin = resolvedWeeklySyncId
    ? "weekly_sync"
    : "manual";
  const resolvedQuote = resolvedWeeklySyncId
    ? (input.commitmentQuote ?? "").trim() || null
    : null;

  const [maxRow] = await db
    .select({
      maxNumber: sql<number>`coalesce(max(${tasks.taskNumber}), 0)::int`,
    })
    .from(tasks)
    .where(eq(tasks.projectId, input.projectId));

  const nextTaskNumber = Number(maxRow?.maxNumber ?? 0) + 1;
  const status = input.status ?? "pending";
  const parsedDueDate =
    input.dueDate && input.dueDate.trim()
      ? new Date(`${input.dueDate.trim()}T18:00:00Z`)
      : null;

  const [inserted] = await db
    .insert(tasks)
    .values({
      projectId: input.projectId,
      taskNumber: nextTaskNumber,
      title,
      description: (input.description ?? "").trim(),
      status,
      priority: input.priority ?? "medium",
      category: input.category ?? "feature",
      originType,
      weeklySyncId: resolvedWeeklySyncId,
      commitmentQuote: resolvedQuote,
      assigneeId: input.assigneeId ?? null,
      dueDate: parsedDueDate,
      completedAt: status === "completed" ? new Date() : null,
    })
    .returning();

  revalidatePath("/");
  revalidatePath("/team");
  revalidatePath(`/projects/${input.projectId}`);
  revalidatePath(`/projects/${input.projectId}/weekly-sync`);

  const allTasks = await listProjectTasks(input.projectId);
  const created = allTasks.find((t) => t.id === inserted.id);
  if (!created) {
    return { ok: false, error: "Created task could not be reloaded." };
  }

  return { ok: true, task: created };
}

export async function updateTaskAction(input: {
  taskId: number;
  projectId: number;
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  category?: TaskCategory;
  assigneeId?: number | null;
  dueDate?: string | null;
  weeklySyncId?: number | null;
  commitmentQuote?: string | null;
}): Promise<{ ok: true; task: TaskItem } | { ok: false; error: string }> {
  const db = getDb();

  const updates: Partial<typeof tasks.$inferInsert> = {};

  if (input.title !== undefined) {
    const trimmed = input.title.trim();
    if (!trimmed) {
      return { ok: false, error: "Task title cannot be empty." };
    }
    updates.title = trimmed;
  }

  if (input.description !== undefined) {
    updates.description = input.description;
  }

  if (input.status !== undefined) {
    updates.status = input.status;
    updates.completedAt = input.status === "completed" ? new Date() : null;
  }

  if (input.priority !== undefined) {
    updates.priority = input.priority;
  }

  if (input.category !== undefined) {
    updates.category = input.category;
  }

  if (input.assigneeId !== undefined) {
    updates.assigneeId = input.assigneeId;
  }

  if (input.dueDate !== undefined) {
    updates.dueDate =
      input.dueDate && input.dueDate.trim()
        ? new Date(`${input.dueDate.trim()}T18:00:00Z`)
        : null;
  }

  if (input.weeklySyncId !== undefined) {
    if (input.weeklySyncId === null) {
      updates.originType = "manual";
      updates.weeklySyncId = null;
      updates.commitmentQuote = null;
    } else {
      const [sync] = await db
        .select({ id: weeklySyncs.id })
        .from(weeklySyncs)
        .where(
          and(
            eq(weeklySyncs.id, input.weeklySyncId),
            eq(weeklySyncs.projectId, input.projectId),
          ),
        )
        .limit(1);

      if (!sync) {
        return {
          ok: false,
          error:
            "Selected Weekly Sync session does not belong to this project.",
        };
      }
      updates.originType = "weekly_sync";
      updates.weeklySyncId = sync.id;
    }
  }

  if (
    input.commitmentQuote !== undefined &&
    input.weeklySyncId !== null
  ) {
    updates.commitmentQuote = (input.commitmentQuote ?? "").trim() || null;
  }

  const [updated] = await db
    .update(tasks)
    .set(updates)
    .where(
      and(eq(tasks.id, input.taskId), eq(tasks.projectId, input.projectId)),
    )
    .returning();

  if (!updated) {
    return { ok: false, error: "Task not found." };
  }

  revalidatePath("/");
  revalidatePath("/team");
  revalidatePath(`/projects/${input.projectId}`);
  revalidatePath(`/projects/${input.projectId}/weekly-sync`);

  const allTasks = await listProjectTasks(input.projectId);
  const reloaded = allTasks.find((t) => t.id === updated.id);
  if (!reloaded) {
    return { ok: false, error: "Updated task could not be reloaded." };
  }

  return { ok: true, task: reloaded };
}
