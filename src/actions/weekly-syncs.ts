"use server";

import { revalidatePath } from "next/cache";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  tasks,
  weeklySyncs,
  type TaskCategory,
  type TaskPriority,
  type TaskStatus,
} from "@/db/schema";

export interface LinkedSyncTask {
  id: number;
  taskNumber: number;
  title: string;
  status: TaskStatus;
  commitmentQuote: string | null;
}

export interface WeeklySyncItem {
  id: number;
  projectId: number;
  sessionNumber: number;
  title: string;
  notes: string;
  meetingDate: string;
  linkedTasks: LinkedSyncTask[];
}

export async function listProjectWeeklySyncs(
  projectId: number,
): Promise<WeeklySyncItem[]> {
  const db = getDb();

  const [syncRows, syncTasks] = await Promise.all([
    db
      .select()
      .from(weeklySyncs)
      .where(eq(weeklySyncs.projectId, projectId))
      .orderBy(desc(weeklySyncs.sessionNumber)),
    db
      .select({
        id: tasks.id,
        taskNumber: tasks.taskNumber,
        title: tasks.title,
        status: tasks.status,
        weeklySyncId: tasks.weeklySyncId,
        commitmentQuote: tasks.commitmentQuote,
      })
      .from(tasks)
      .where(eq(tasks.projectId, projectId)),
  ]);

  return syncRows.map((sync) => ({
    id: sync.id,
    projectId: sync.projectId,
    sessionNumber: sync.sessionNumber,
    title: sync.title,
    notes: sync.notes,
    meetingDate: sync.meetingDate.toISOString(),
    linkedTasks: syncTasks
      .filter((t) => t.weeklySyncId === sync.id)
      .map((t) => ({
        id: t.id,
        taskNumber: t.taskNumber,
        title: t.title,
        status: t.status,
        commitmentQuote: t.commitmentQuote,
      })),
  }));
}

export async function createWeeklySyncAction(input: {
  projectId: number;
  title: string;
  notes: string;
  meetingDate?: string;
}): Promise<
  { ok: true; session: WeeklySyncItem } | { ok: false; error: string }
> {
  const title = input.title.trim();
  const notes = input.notes.trim();

  if (!title) {
    return { ok: false, error: "Session title is required." };
  }
  if (!notes) {
    return {
      ok: false,
      error: "Add at least one commitment or meeting note.",
    };
  }

  const db = getDb();

  const [maxRow] = await db
    .select({
      maxSession: sql<number>`coalesce(max(${weeklySyncs.sessionNumber}), 0)::int`,
    })
    .from(weeklySyncs)
    .where(eq(weeklySyncs.projectId, input.projectId));

  const nextSessionNumber = Number(maxRow?.maxSession ?? 0) + 1;
  const parsedDate =
    input.meetingDate && input.meetingDate.trim()
      ? new Date(`${input.meetingDate.trim()}T16:00:00Z`)
      : new Date();

  const [created] = await db
    .insert(weeklySyncs)
    .values({
      projectId: input.projectId,
      sessionNumber: nextSessionNumber,
      title,
      notes,
      meetingDate: parsedDate,
    })
    .returning();

  revalidatePath("/");
  revalidatePath("/team");
  revalidatePath(`/projects/${input.projectId}`);
  revalidatePath(`/projects/${input.projectId}/weekly-sync`);

  return {
    ok: true,
    session: {
      id: created.id,
      projectId: created.projectId,
      sessionNumber: created.sessionNumber,
      title: created.title,
      notes: created.notes,
      meetingDate: created.meetingDate.toISOString(),
      linkedTasks: [],
    },
  };
}

export async function convertCommitmentToTaskAction(input: {
  projectId: number;
  weeklySyncId: number;
  commitmentText: string;
  category?: TaskCategory;
  priority?: TaskPriority;
  assigneeId?: number | null;
}): Promise<
  { ok: true; task: LinkedSyncTask } | { ok: false; error: string }
> {
  const commitment = input.commitmentText.trim();
  if (!commitment) {
    return { ok: false, error: "Commitment text cannot be empty." };
  }

  const db = getDb();

  const [maxRow] = await db
    .select({
      maxNumber: sql<number>`coalesce(max(${tasks.taskNumber}), 0)::int`,
    })
    .from(tasks)
    .where(eq(tasks.projectId, input.projectId));

  const nextTaskNumber = Number(maxRow?.maxNumber ?? 0) + 1;
  const conciseTitle =
    commitment.length > 96
      ? `${commitment.slice(0, 93).trimEnd()}...`
      : commitment;

  const [created] = await db
    .insert(tasks)
    .values({
      projectId: input.projectId,
      taskNumber: nextTaskNumber,
      title: conciseTitle,
      description: commitment,
      status: "pending",
      priority: input.priority ?? "medium",
      category: input.category ?? "feature",
      originType: "weekly_sync",
      weeklySyncId: input.weeklySyncId,
      commitmentQuote: commitment,
      assigneeId: input.assigneeId ?? null,
      dueDate: null,
      completedAt: null,
    })
    .returning();

  revalidatePath("/");
  revalidatePath("/team");
  revalidatePath(`/projects/${input.projectId}`);
  revalidatePath(`/projects/${input.projectId}/weekly-sync`);

  return {
    ok: true,
    task: {
      id: created.id,
      taskNumber: created.taskNumber,
      title: created.title,
      status: created.status,
      commitmentQuote: created.commitmentQuote,
    },
  };
}
