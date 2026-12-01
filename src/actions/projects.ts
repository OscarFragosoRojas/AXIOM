"use server";

import { revalidatePath } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  members,
  projectMembers,
  projects,
  tasks,
  weeklySyncs,
} from "@/db/schema";

export interface MemberSummary {
  id: number;
  name: string;
  email: string;
  roleTitle: string;
  initials: string;
}

export interface ProjectSummary {
  id: number;
  prefix: string;
  name: string;
  description: string;
  clientOrArea: string;
  status: string;
  createdAt: string;
  lead: MemberSummary;
  members: MemberSummary[];
  totalTasks: number;
  openTasks: number;
  completedTasks: number;
  progressPercent: number;
  weeklySyncCount: number;
  weeklyCommitmentTasks: number;
  latestMeetingDate: string | null;
}

export interface PortfolioMetrics {
  activeProjects: number;
  openTasks: number;
  totalTasks: number;
  weeklyCommitments: number;
  completionRate: number;
}

export async function listMembers(): Promise<MemberSummary[]> {
  const rows = await getDb()
    .select({
      id: members.id,
      name: members.name,
      email: members.email,
      roleTitle: members.roleTitle,
      initials: members.initials,
    })
    .from(members)
    .orderBy(asc(members.id));

  return rows;
}

export async function listProjectsWithMetrics(): Promise<{
  projects: ProjectSummary[];
  kpis: PortfolioMetrics;
}> {
  const db = getDb();

  const [projectRows, memberRows, projectMemberRows, taskRows, syncRows] =
    await Promise.all([
      db.select().from(projects).orderBy(asc(projects.id)),
      db.select().from(members).orderBy(asc(members.id)),
      db.select().from(projectMembers),
      db
        .select({
          projectId: tasks.projectId,
          status: tasks.status,
          originType: tasks.originType,
        })
        .from(tasks),
      db
        .select({
          projectId: weeklySyncs.projectId,
          meetingDate: weeklySyncs.meetingDate,
        })
        .from(weeklySyncs)
        .orderBy(desc(weeklySyncs.meetingDate)),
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

  const summaries: ProjectSummary[] = projectRows.map((project) => {
    const projectTasks = taskRows.filter((t) => t.projectId === project.id);
    const totalTasks = projectTasks.length;
    const completedTasks = projectTasks.filter(
      (t) => t.status === "completed",
    ).length;
    const openTasks = totalTasks - completedTasks;
    const progressPercent =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const weeklyCommitmentTasks = projectTasks.filter(
      (t) => t.originType === "weekly_sync",
    ).length;

    const projectSyncs = syncRows.filter((s) => s.projectId === project.id);
    const latestMeetingDate =
      projectSyncs.length > 0
        ? projectSyncs[0].meetingDate.toISOString()
        : null;

    const linkedMembers = projectMemberRows
      .filter((pm) => pm.projectId === project.id)
      .map((pm) => memberMap.get(pm.memberId))
      .filter((m): m is MemberSummary => Boolean(m));

    const lead = memberMap.get(project.leadId) ?? {
      id: project.leadId,
      name: "Unassigned",
      email: "",
      roleTitle: "Project Lead",
      initials: "??",
    };

    const membersList =
      linkedMembers.length > 0 ? linkedMembers : [lead];

    return {
      id: project.id,
      prefix: project.prefix,
      name: project.name,
      description: project.description,
      clientOrArea: project.clientOrArea,
      status: project.status,
      createdAt: project.createdAt.toISOString(),
      lead,
      members: membersList,
      totalTasks,
      openTasks,
      completedTasks,
      progressPercent,
      weeklySyncCount: projectSyncs.length,
      weeklyCommitmentTasks,
      latestMeetingDate,
    };
  });

  const totalTasks = summaries.reduce((acc, p) => acc + p.totalTasks, 0);
  const openTasks = summaries.reduce((acc, p) => acc + p.openTasks, 0);
  const completedTasks = summaries.reduce(
    (acc, p) => acc + p.completedTasks,
    0,
  );
  const weeklyCommitments = summaries.reduce(
    (acc, p) => acc + p.weeklyCommitmentTasks,
    0,
  );

  const kpis: PortfolioMetrics = {
    activeProjects: summaries.filter((p) => p.status === "active").length,
    openTasks,
    totalTasks,
    weeklyCommitments,
    completionRate:
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
  };

  return { projects: summaries, kpis };
}

export async function getProjectWithMetrics(
  projectId: number,
): Promise<ProjectSummary | null> {
  const { projects: all } = await listProjectsWithMetrics();
  return all.find((p) => p.id === projectId) ?? null;
}

function validateProjectFields(input: {
  name: string;
  prefix: string;
  description: string;
  clientOrArea: string;
}):
  | {
      ok: true;
      data: {
        name: string;
        prefix: string;
        description: string;
        clientOrArea: string;
      };
    }
  | { ok: false; error: string } {
  const name = input.name.trim();
  const prefix = input.prefix.trim().toUpperCase();
  const description = input.description.trim();
  const clientOrArea = input.clientOrArea.trim() || "Core Operations";

  if (!name) {
    return { ok: false, error: "Project name is required." };
  }
  if (!/^[A-Z0-9]{2,6}$/.test(prefix)) {
    return {
      ok: false,
      error: "Project prefix must be 2 to 6 uppercase letters or digits.",
    };
  }
  if (!description) {
    return { ok: false, error: "Project scope description is required." };
  }

  return {
    ok: true,
    data: { name, prefix, description, clientOrArea },
  };
}

function revalidateProjectPaths(projectId?: number) {
  revalidatePath("/");
  revalidatePath("/team");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`, "layout");
  }
}

export async function createProjectAction(input: {
  name: string;
  prefix: string;
  description: string;
  clientOrArea: string;
  leadId: number;
  status?: string;
  memberIds?: number[];
}): Promise<{ ok: true; projectId: number } | { ok: false; error: string }> {
  const validation = validateProjectFields(input);
  if (!validation.ok) return validation;
  const { name, prefix, description, clientOrArea } = validation.data;

  const db = getDb();

  const existing = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.prefix, prefix))
    .limit(1);

  if (existing.length > 0) {
    return {
      ok: false,
      error: `Project prefix "${prefix}" is already in use.`,
    };
  }

  const allMembers = await db.select({ id: members.id }).from(members);
  const targetMemberIds = new Set<number>(
    input.memberIds && input.memberIds.length > 0
      ? input.memberIds
      : allMembers.map((m) => m.id),
  );
  targetMemberIds.add(input.leadId);

  const [created] = await db
    .insert(projects)
    .values({
      prefix,
      name,
      description,
      clientOrArea,
      leadId: input.leadId,
      status: input.status?.trim() || "active",
    })
    .returning();

  if (targetMemberIds.size > 0) {
    await db.insert(projectMembers).values(
      Array.from(targetMemberIds).map((memberId) => ({
        projectId: created.id,
        memberId,
      })),
    );
  }

  revalidateProjectPaths(created.id);

  return { ok: true, projectId: created.id };
}

export async function updateProjectAction(input: {
  projectId: number;
  name: string;
  prefix: string;
  description: string;
  clientOrArea: string;
  leadId: number;
  status: string;
  memberIds?: number[];
}): Promise<{ ok: true; projectId: number } | { ok: false; error: string }> {
  const validation = validateProjectFields(input);
  if (!validation.ok) return validation;
  const { name, prefix, description, clientOrArea } = validation.data;

  const db = getDb();

  const conflicting = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.prefix, prefix))
    .limit(1);

  if (conflicting.length > 0 && conflicting[0].id !== input.projectId) {
    return {
      ok: false,
      error: `Project prefix "${prefix}" is already used by another project.`,
    };
  }

  const [updated] = await db
    .update(projects)
    .set({
      name,
      prefix,
      description,
      clientOrArea,
      leadId: input.leadId,
      status: input.status.trim() || "active",
    })
    .where(eq(projects.id, input.projectId))
    .returning({ id: projects.id });

  if (!updated) {
    return { ok: false, error: "Project not found." };
  }

  if (input.memberIds) {
    const nextIds = new Set<number>(input.memberIds);
    nextIds.add(input.leadId);

    await db
      .delete(projectMembers)
      .where(eq(projectMembers.projectId, input.projectId));

    if (nextIds.size > 0) {
      await db.insert(projectMembers).values(
        Array.from(nextIds).map((memberId) => ({
          projectId: input.projectId,
          memberId,
        })),
      );
    }
  }

  revalidateProjectPaths(input.projectId);

  return { ok: true, projectId: input.projectId };
}

export async function deleteProjectAction(
  projectId: number,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = getDb();

  const [deleted] = await db
    .delete(projects)
    .where(eq(projects.id, projectId))
    .returning({ id: projects.id });

  if (!deleted) {
    return { ok: false, error: "Project not found." };
  }

  revalidateProjectPaths(projectId);

  return { ok: true };
}
