import {
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const taskStatusEnum = pgEnum("task_status", [
  "pending",
  "in_progress",
  "blocked",
  "completed",
]);

export const taskPriorityEnum = pgEnum("task_priority", [
  "low",
  "medium",
  "high",
]);

export const taskCategoryEnum = pgEnum("task_category", [
  "ui_visual",
  "logic_backend",
  "bug_error",
  "feature",
  "integration",
  "config_infra",
  "discovery",
]);

export const taskOriginEnum = pgEnum("task_origin", ["manual", "weekly_sync"]);

export const members = pgTable("members", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  roleTitle: text("role_title").notNull(),
  initials: text("initials").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  prefix: text("prefix").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  clientOrArea: text("client_or_area").notNull(),
  leadId: integer("lead_id")
    .notNull()
    .references(() => members.id, { onDelete: "restrict" }),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const projectMembers = pgTable(
  "project_members",
  {
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    memberId: integer("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.projectId, table.memberId] })],
);

export const weeklySyncs = pgTable(
  "weekly_syncs",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    sessionNumber: integer("session_number").notNull(),
    title: text("title").notNull(),
    notes: text("notes").notNull(),
    meetingDate: timestamp("meeting_date", { withTimezone: true }).notNull(),
  },
  (table) => [
    uniqueIndex("weekly_syncs_project_session_idx").on(
      table.projectId,
      table.sessionNumber,
    ),
  ],
);

export const tasks = pgTable(
  "tasks",
  {
    id: serial("id").primaryKey(),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    taskNumber: integer("task_number").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    status: taskStatusEnum("status").notNull().default("pending"),
    priority: taskPriorityEnum("priority").notNull().default("medium"),
    category: taskCategoryEnum("category").notNull().default("feature"),
    originType: taskOriginEnum("origin_type").notNull().default("manual"),
    weeklySyncId: integer("weekly_sync_id").references(() => weeklySyncs.id, {
      onDelete: "set null",
    }),
    commitmentQuote: text("commitment_quote"),
    assigneeId: integer("assignee_id").references(() => members.id, {
      onDelete: "set null",
    }),
    dueDate: timestamp("due_date", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("tasks_project_number_idx").on(
      table.projectId,
      table.taskNumber,
    ),
  ],
);

export type Member = typeof members.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type WeeklySync = typeof weeklySyncs.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type TaskStatus = (typeof taskStatusEnum.enumValues)[number];
export type TaskPriority = (typeof taskPriorityEnum.enumValues)[number];
export type TaskCategory = (typeof taskCategoryEnum.enumValues)[number];
export type TaskOrigin = (typeof taskOriginEnum.enumValues)[number];
