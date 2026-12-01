import { config } from "dotenv";
import { eq } from "drizzle-orm";
import { getDb } from "./index";
import {
  members,
  projectMembers,
  projects,
  tasks,
  weeklySyncs,
} from "./schema";

config({ path: ".env.local" });
config();

async function seed() {
  const db = getDb();

  const existingProject = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.prefix, "AX"))
    .limit(1);

  if (existingProject.length > 0) {
    console.log("Seed data already present (project AX exists). Skipping.");
    return;
  }

  console.log("Seeding AXIOM Phase 1 workspace in Neon Postgres...");

  const insertedMembers = await db
    .insert(members)
    .values([
      {
        name: "Marcus Vance",
        email: "marcus@axiom.dev",
        roleTitle: "Project Lead",
        initials: "MV",
      },
      {
        name: "Elena Rostova",
        email: "elena@axiom.dev",
        roleTitle: "Senior Frontend Engineer",
        initials: "ER",
      },
      {
        name: "Devon Brooks",
        email: "devon@axiom.dev",
        roleTitle: "Backend & Systems Engineer",
        initials: "DB",
      },
    ])
    .returning();

  const [lead, frontendEng, backendEng] = insertedMembers;

  const [project] = await db
    .insert(projects)
    .values({
      prefix: "AX",
      name: "Axiom Core Platform — Phase 1",
      description:
        "Centralized operational workspace for tracking engineering deliverables, weekly sync commitments, and verifiable task execution across core systems.",
      clientOrArea: "Core Operations",
      leadId: lead.id,
      status: "active",
    })
    .returning();

  await db.insert(projectMembers).values(
    insertedMembers.map((member) => ({
      projectId: project.id,
      memberId: member.id,
    })),
  );

  const [sessionOne] = await db
    .insert(weeklySyncs)
    .values({
      projectId: project.id,
      sessionNumber: 1,
      title: "Session #01 — Architecture Alignment & Sprint Commitments",
      notes: [
        "01. Ship the floating pill navigation and project switcher before Friday so stakeholders can navigate workspaces cleanly.",
        "02. Lock down the 5-table Phase 1 schema in Neon Postgres and verify end-to-end Server Action mutations.",
        "03. Standardize status transitions and category tags across the split-view task drawer.",
        "04. Prepare weekly commitment traceability links so every meeting action item resolves into an owned task.",
      ].join("\n"),
      meetingDate: new Date("2026-11-30T16:00:00Z"),
    })
    .returning();

  await db.insert(tasks).values([
    {
      projectId: project.id,
      taskNumber: 1,
      title: "Implement floating navigation pill and project switcher",
      description:
        "Build the top frosted-glass pill navbar with portfolio return button, project popover switcher, and primary Create Task CTA matching Axiom dark tokens.",
      status: "completed",
      priority: "high",
      category: "ui_visual",
      originType: "weekly_sync",
      weeklySyncId: sessionOne.id,
      commitmentQuote:
        "Ship the floating pill navigation and project switcher before Friday so stakeholders can navigate workspaces cleanly.",
      assigneeId: frontendEng.id,
      dueDate: new Date("2026-12-03T18:00:00Z"),
      completedAt: new Date("2026-12-01T14:30:00Z"),
    },
    {
      projectId: project.id,
      taskNumber: 2,
      title: "Wire Postgres schema and Drizzle query layer on Neon",
      description:
        "Configure serverless HTTP Drizzle client with pooled DATABASE_URL for request handlers and direct unpooled connection for Drizzle Kit schema pushes.",
      status: "in_progress",
      priority: "high",
      category: "logic_backend",
      originType: "weekly_sync",
      weeklySyncId: sessionOne.id,
      commitmentQuote:
        "Lock down the 5-table Phase 1 schema in Neon Postgres and verify end-to-end Server Action mutations.",
      assigneeId: backendEng.id,
      dueDate: new Date("2026-12-05T18:00:00Z"),
    },
    {
      projectId: project.id,
      taskNumber: 3,
      title: "Fix focus ring clipping inside split-view detail drawer",
      description:
        "Textarea focus outlines inside the right-hand task drawer clip against the container overflow boundary on compact laptop viewports.",
      status: "blocked",
      priority: "medium",
      category: "bug_error",
      originType: "manual",
      weeklySyncId: null,
      commitmentQuote: null,
      assigneeId: frontendEng.id,
      dueDate: new Date("2026-12-06T18:00:00Z"),
    },
    {
      projectId: project.id,
      taskNumber: 4,
      title: "Add one-click Weekly Sync commitment conversion flow",
      description:
        "Allow any numbered commitment in a Weekly Sync session to spawn a linked task pre-populated with originType weekly_sync and the verbatim commitment quote.",
      status: "pending",
      priority: "low",
      category: "feature",
      originType: "manual",
      weeklySyncId: null,
      commitmentQuote: null,
      assigneeId: lead.id,
      dueDate: new Date("2026-12-10T18:00:00Z"),
    },
  ]);

  console.log(
    `Seeded 3 members, project ${project.prefix} (#${project.id}), 1 weekly sync, and 4 tasks.`,
  );
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  });
