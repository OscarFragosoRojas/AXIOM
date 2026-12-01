"use server";

import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { members, projectMembers, projects, tasks } from "@/db/schema";

export interface MemberDetail {
  id: number;
  name: string;
  email: string;
  roleTitle: string;
  initials: string;
  createdAt: string;
  leadingProjectCount: number;
  projectIds: number[];
  assignedTaskCount: number;
  completedTaskCount: number;
}

function normalizeInitials(raw: string, name: string): string {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 3);
  if (cleaned.length >= 1) return cleaned;

  const derived = name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return derived || "TM";
}

export async function listMembersWithStats(): Promise<MemberDetail[]> {
  const db = getDb();

  const [memberRows, projectRows, projectMemberRows, taskRows] =
    await Promise.all([
      db.select().from(members).orderBy(asc(members.id)),
      db.select({ id: projects.id, leadId: projects.leadId }).from(projects),
      db.select().from(projectMembers),
      db
        .select({
          assigneeId: tasks.assigneeId,
          status: tasks.status,
        })
        .from(tasks),
    ]);

  return memberRows.map((member) => {
    const memberProjects = projectMemberRows
      .filter((pm) => pm.memberId === member.id)
      .map((pm) => pm.projectId);
    const leadingCount = projectRows.filter(
      (p) => p.leadId === member.id,
    ).length;
    const assignedTasks = taskRows.filter((t) => t.assigneeId === member.id);
    const completedCount = assignedTasks.filter(
      (t) => t.status === "completed",
    ).length;

    return {
      id: member.id,
      name: member.name,
      email: member.email,
      roleTitle: member.roleTitle,
      initials: member.initials,
      createdAt: member.createdAt.toISOString(),
      leadingProjectCount: leadingCount,
      projectIds: memberProjects,
      assignedTaskCount: assignedTasks.length,
      completedTaskCount: completedCount,
    };
  });
}

function revalidateAllWorkspacePaths() {
  revalidatePath("/");
  revalidatePath("/team");
  revalidatePath("/projects/[projectId]", "layout");
}

export async function createMemberAction(input: {
  name: string;
  email: string;
  roleTitle: string;
  initials?: string;
}): Promise<
  { ok: true; member: MemberDetail } | { ok: false; error: string }
> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const roleTitle = input.roleTitle.trim() || "Collaborator";
  const initials = normalizeInitials(input.initials ?? "", name);

  if (!name) {
    return { ok: false, error: "Member name is required." };
  }
  if (!email || !email.includes("@")) {
    return { ok: false, error: "A valid email address is required." };
  }

  const db = getDb();
  const existing = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (existing.length > 0) {
    return { ok: false, error: `Email "${email}" is already registered.` };
  }

  const [created] = await db
    .insert(members)
    .values({
      name,
      email,
      roleTitle,
      initials,
    })
    .returning();

  revalidateAllWorkspacePaths();

  return {
    ok: true,
    member: {
      id: created.id,
      name: created.name,
      email: created.email,
      roleTitle: created.roleTitle,
      initials: created.initials,
      createdAt: created.createdAt.toISOString(),
      leadingProjectCount: 0,
      projectIds: [],
      assignedTaskCount: 0,
      completedTaskCount: 0,
    },
  };
}

export async function updateMemberAction(input: {
  memberId: number;
  name: string;
  email: string;
  roleTitle: string;
  initials: string;
}): Promise<
  { ok: true; member: MemberDetail } | { ok: false; error: string }
> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const roleTitle = input.roleTitle.trim();
  const initials = normalizeInitials(input.initials, name);

  if (!name) {
    return { ok: false, error: "Member name is required." };
  }
  if (!email || !email.includes("@")) {
    return { ok: false, error: "A valid email address is required." };
  }
  if (!roleTitle) {
    return { ok: false, error: "Role title is required." };
  }

  const db = getDb();

  const conflicting = await db
    .select({ id: members.id })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (conflicting.length > 0 && conflicting[0].id !== input.memberId) {
    return { ok: false, error: `Email "${email}" belongs to another member.` };
  }

  const [updated] = await db
    .update(members)
    .set({
      name,
      email,
      roleTitle,
      initials,
    })
    .where(eq(members.id, input.memberId))
    .returning();

  if (!updated) {
    return { ok: false, error: "Team member not found." };
  }

  revalidateAllWorkspacePaths();

  const all = await listMembersWithStats();
  const reloaded = all.find((m) => m.id === updated.id);
  if (!reloaded) {
    return { ok: false, error: "Updated member could not be reloaded." };
  }

  return { ok: true, member: reloaded };
}

export async function deleteMemberAction(
  memberId: number,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = getDb();

  const ledProjects = await db
    .select({ id: projects.id, name: projects.name })
    .from(projects)
    .where(eq(projects.leadId, memberId));

  if (ledProjects.length > 0) {
    return {
      ok: false,
      error: `Reassign project lead on ${ledProjects.map((p) => p.name).join(", ")} before removing this member.`,
    };
  }

  const [deleted] = await db
    .delete(members)
    .where(eq(members.id, memberId))
    .returning({ id: members.id });

  if (!deleted) {
    return { ok: false, error: "Team member not found." };
  }

  revalidateAllWorkspacePaths();

  return { ok: true };
}
