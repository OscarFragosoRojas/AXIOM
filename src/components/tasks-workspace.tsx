"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  Filter,
  MessageSquareQuote,
  Plus,
  Search,
  X,
} from "lucide-react";
import type { MemberSummary, ProjectSummary } from "@/actions/projects";
import {
  createTaskAction,
  listProjectTasks,
  updateTaskAction,
  type TaskItem,
} from "@/actions/tasks";
import type { WeeklySyncItem } from "@/actions/weekly-syncs";
import type { TaskCategory, TaskPriority, TaskStatus } from "@/db/schema";
import {
  formatShortDate,
  formatTaskCode,
  parseCommitments,
  TASK_CATEGORY_META,
  TASK_CATEGORY_OPTIONS,
  TASK_PRIORITY_OPTIONS,
  TASK_STATUS_META,
  TASK_STATUS_OPTIONS,
  toDateInputValue,
} from "@/lib/axiom";
import { MemberAvatar } from "./axiom-brand";
import { ProjectWorkspaceChrome } from "./project-workspace-chrome";

interface TasksWorkspaceProps {
  project: ProjectSummary;
  allProjects: ProjectSummary[];
  members: MemberSummary[];
  initialTasks: TaskItem[];
  weeklySyncs: WeeklySyncItem[];
  initialSelectedTaskId?: number | null;
}

export function TasksWorkspace({
  project,
  allProjects,
  members,
  initialTasks,
  weeklySyncs,
  initialSelectedTaskId,
}: TasksWorkspaceProps) {
  const router = useRouter();
  const [filteredTasks, setFilteredTasks] = useState<TaskItem[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(() => {
    if (
      initialSelectedTaskId &&
      initialTasks.some((t) => t.id === initialSelectedTaskId)
    ) {
      return initialSelectedTaskId;
    }
    return initialTasks[0]?.id ?? null;
  });

  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | "all">(
    "all",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  const [isFiltering, startFilterTransition] = useTransition();
  const [isMutating, startMutateTransition] = useTransition();
  const [drawerNotice, setDrawerNotice] = useState<string | null>(null);

  const tasks = filteredTasks ?? initialTasks;
  const selectedTask =
    tasks.find((t) => t.id === selectedId) ?? tasks[0] ?? null;

  function applyFilters(
    nextStatus: TaskStatus | "all",
    nextCategory: TaskCategory | "all",
    nextSearch: string,
  ) {
    setStatusFilter(nextStatus);
    setCategoryFilter(nextCategory);
    setSearchQuery(nextSearch);

    const hasActiveFilters =
      nextStatus !== "all" ||
      nextCategory !== "all" ||
      nextSearch.trim() !== "";

    startFilterTransition(async () => {
      const nextList = await listProjectTasks(project.id, {
        status: nextStatus,
        category: nextCategory,
        search: nextSearch,
      });
      setFilteredTasks(hasActiveFilters ? nextList : null);
      if (nextList.length > 0 && !nextList.some((t) => t.id === selectedId)) {
        setSelectedId(nextList[0].id);
      }
    });
  }

  function patchLocalTask(updated: TaskItem) {
    setFilteredTasks((prev) =>
      prev ? prev.map((item) => (item.id === updated.id ? updated : item)) : null,
    );
  }

  function handleQuickFieldUpdate(
    task: TaskItem,
    patch: {
      status?: TaskStatus;
      priority?: TaskPriority;
      category?: TaskCategory;
      assigneeId?: number | null;
      dueDate?: string | null;
      weeklySyncId?: number | null;
      commitmentQuote?: string | null;
    },
  ) {
    setDrawerNotice(null);
    startMutateTransition(async () => {
      const res = await updateTaskAction({
        taskId: task.id,
        projectId: project.id,
        ...patch,
      });
      if (!res.ok) {
        setDrawerNotice(res.error);
        return;
      }
      patchLocalTask(res.task);
      router.refresh();
    });
  }

  function handleSaveTextFields(
    task: TaskItem,
    title: string,
    description: string,
    commitmentQuote: string,
  ) {
    setDrawerNotice(null);
    startMutateTransition(async () => {
      const res = await updateTaskAction({
        taskId: task.id,
        projectId: project.id,
        title,
        description,
        ...(task.weeklySyncId ? { commitmentQuote } : {}),
      });
      if (!res.ok) {
        setDrawerNotice(res.error);
        return;
      }
      patchLocalTask(res.task);
      setDrawerNotice("Saved");
      router.refresh();
    });
  }

  return (
    <ProjectWorkspaceChrome
      project={project}
      allProjects={allProjects}
      members={members}
      activeTab="tasks"
      primaryAction={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0a0a0a] transition hover:bg-[#ededed]"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Task
        </button>
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {/* Left Split Pane: Filters & Master Task List */}
        <div className="min-w-0 flex-1 space-y-4">
          {/* Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[rgba(229,229,229,0.14)] bg-[#161616] px-4 py-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  applyFilters("all", categoryFilter, searchQuery)
                }
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  statusFilter === "all"
                    ? "border border-[rgba(229,229,229,0.3)] bg-[#1f1f1f] text-[#ededed]"
                    : "border border-[rgba(229,229,229,0.1)] text-[#b2b2b2] hover:text-[#ededed]"
                }`}
              >
                All
              </button>
              {TASK_STATUS_OPTIONS.map((opt) => {
                const active = statusFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      applyFilters(opt.value, categoryFilter, searchQuery)
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "border border-[rgba(229,229,229,0.3)] bg-[#1f1f1f] text-[#ededed]"
                        : "border border-[rgba(229,229,229,0.1)] text-[#b2b2b2] hover:text-[#ededed]"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${TASK_STATUS_META[opt.value].dotClass}`}
                    />
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#686868]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) =>
                    applyFilters(statusFilter, categoryFilter, e.target.value)
                  }
                  placeholder="Filter tasks..."
                  className="w-40 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] py-1 pl-8 pr-3 text-xs text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
                />
              </div>

              <div className="relative inline-flex items-center">
                <Filter className="pointer-events-none absolute left-2.5 h-3 w-3 text-[#686868]" />
                <select
                  aria-label="Filter by category tag"
                  value={categoryFilter}
                  onChange={(e) =>
                    applyFilters(
                      statusFilter,
                      e.target.value as TaskCategory | "all",
                      searchQuery,
                    )
                  }
                  className="rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] py-1 pl-7 pr-3 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
                >
                  <option value="all">All Categories</option>
                  {TASK_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Tasks Master List */}
          <div className="overflow-hidden rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616]">
            {tasks.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-sm font-medium text-[#ededed]">
                  No tasks match the active filters
                </p>
                <p className="mt-1 text-xs text-[#686868]">
                  Adjust your status or category filters, or create a new task
                  to get started.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[rgba(229,229,229,0.14)]">
                {tasks.map((task) => {
                  const isSelected = selectedTask?.id === task.id;
                  const isCompleted = task.status === "completed";
                  const statusMeta = TASK_STATUS_META[task.status];
                  const categoryMeta = TASK_CATEGORY_META[task.category];
                  const taskCode = formatTaskCode(
                    project.prefix,
                    task.taskNumber,
                  );

                  return (
                    <li
                      key={task.id}
                      onClick={() => {
                        setSelectedId(task.id);
                        setDrawerNotice(null);
                      }}
                      className={`cursor-pointer px-4 py-3.5 transition ${
                        isSelected ? "bg-[#1f1f1f]" : "hover:bg-[#1f1f1f]/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickFieldUpdate(task, {
                                status: isCompleted ? "pending" : "completed",
                              });
                            }}
                            aria-label={
                              isCompleted
                                ? `Mark ${taskCode} as pending`
                                : `Mark ${taskCode} as completed`
                            }
                            className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition ${
                              isCompleted
                                ? "border-white bg-white text-[#0a0a0a]"
                                : "border-[#b2b2b2] bg-transparent hover:border-white"
                            }`}
                          >
                            {isCompleted && (
                              <Check className="h-3 w-3 stroke-[2.5]" />
                            )}
                          </button>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-[family-name:var(--font-geist)] text-xs font-medium tracking-[0.02em] text-[#686868]">
                                {taskCode}
                              </span>
                              <span className="truncate text-sm font-medium text-[#ededed]">
                                {task.title}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${categoryMeta.pillClass}`}
                              >
                                {categoryMeta.label}
                              </span>

                              <span className="inline-flex items-center rounded-full border border-[rgba(229,229,229,0.12)] bg-[#0a0a0a]/60 px-2.5 py-0.5 text-[11px] text-[#c2c2c2]">
                                {task.originType === "weekly_sync"
                                  ? `Weekly Sync #${task.weeklySyncSessionNumber ?? 1}`
                                  : "Manual"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.pillClass}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                            />
                            {statusMeta.label}
                          </span>

                          <div className="flex items-center gap-2 text-xs text-[#686868]">
                            {task.assignee ? (
                              <span className="inline-flex items-center gap-1.5 text-[#c2c2c2]">
                                <MemberAvatar
                                  initials={task.assignee.initials}
                                  name={task.assignee.name}
                                  size="xs"
                                />
                                <span className="hidden sm:inline">
                                  {task.assignee.name}
                                </span>
                              </span>
                            ) : (
                              <span>Unassigned</span>
                            )}
                            <span>·</span>
                            <span className="font-[family-name:var(--font-geist)] text-[11px]">
                              {formatShortDate(task.dueDate)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex items-center justify-between border-t border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/40 px-4 py-2.5 text-xs text-[#686868]">
              <span>
                {isFiltering
                  ? "Filtering..."
                  : `Showing ${tasks.length} task${tasks.length === 1 ? "" : "s"}`}
              </span>
              <span className="font-[family-name:var(--font-geist)]">
                {project.prefix} WORKSPACE
              </span>
            </div>
          </div>
        </div>

        {/* Right Split Pane: Task Detail Drawer */}
        <aside className="w-full shrink-0 rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6 lg:sticky lg:top-24 lg:w-[460px] xl:w-[500px]">
          {!selectedTask ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#ededed]">
                No task selected
              </p>
              <p className="mt-1 text-xs text-[#686868]">
                Select a task from the list or create a new one to inspect and
                edit details.
              </p>
            </div>
          ) : (
            <TaskDetailDrawer
              key={`${selectedTask.id}:${selectedTask.weeklySyncId ?? "manual"}:${selectedTask.commitmentQuote ?? ""}`}
              task={selectedTask}
              projectPrefix={project.prefix}
              members={members}
              weeklySyncs={weeklySyncs}
              isMutating={isMutating}
              notice={drawerNotice}
              onQuickFieldUpdate={(patch) =>
                handleQuickFieldUpdate(selectedTask, patch)
              }
              onSaveTextFields={(title, description, commitmentQuote) =>
                handleSaveTextFields(
                  selectedTask,
                  title,
                  description,
                  commitmentQuote,
                )
              }
            />
          )}
        </aside>
      </div>

      <CreateTaskModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        projectId={project.id}
        members={members}
        weeklySyncs={weeklySyncs}
        onCreated={(created) => {
          setFilteredTasks((prev) => (prev ? [...prev, created] : null));
          setSelectedId(created.id);
          router.refresh();
        }}
      />
    </ProjectWorkspaceChrome>
  );
}

function WeeklySyncOriginControls({
  weeklySyncs,
  weeklySyncId,
  commitmentQuote,
  onSyncChange,
  onCommitmentPick,
  onQuoteChange,
}: {
  weeklySyncs: WeeklySyncItem[];
  weeklySyncId: number | null;
  commitmentQuote: string;
  onSyncChange: (nextSyncId: number | null) => void;
  onCommitmentPick: (text: string) => void;
  onQuoteChange: (text: string) => void;
}) {
  const activeSync = weeklySyncs.find((s) => s.id === weeklySyncId) ?? null;
  const commitments = activeSync ? parseCommitments(activeSync.notes) : [];

  return (
    <div className="space-y-3 rounded-[12px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 p-3.5">
      <div>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
          Origin / Weekly Sync
        </label>
        <select
          aria-label="Weekly Sync session"
          value={weeklySyncId ?? ""}
          onChange={(e) =>
            onSyncChange(e.target.value ? Number(e.target.value) : null)
          }
          className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-2.5 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
        >
          <option value="">Manual (No Weekly Sync)</option>
          {weeklySyncs.map((sync) => (
            <option key={sync.id} value={sync.id}>
              Session #{String(sync.sessionNumber).padStart(2, "0")} —{" "}
              {sync.title}
            </option>
          ))}
        </select>
      </div>

      {activeSync && (
        <>
          {commitments.length > 0 && (
            <div>
              <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
                Link Session Commitment (Optional)
              </label>
              <select
                aria-label="Link session commitment"
                value={
                  commitments.some((c) => c.text === commitmentQuote)
                    ? commitmentQuote
                    : ""
                }
                onChange={(e) => {
                  if (e.target.value) {
                    onCommitmentPick(e.target.value);
                  }
                }}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-2.5 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                <option value="">Select a numbered commitment...</option>
                {commitments.map((c) => (
                  <option key={c.index} value={c.text}>
                    {c.index}.{" "}
                    {c.text.length > 68 ? `${c.text.slice(0, 65)}...` : c.text}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
              Commitment Quote
            </label>
            <textarea
              rows={2}
              value={commitmentQuote}
              onChange={(e) => onQuoteChange(e.target.value)}
              placeholder="Optional verbatim quote or agreement from this session..."
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] border-l-2 border-l-[#6b62f2] bg-[#0a0a0a] px-3 py-2 text-xs leading-relaxed text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
            />
          </div>
        </>
      )}
    </div>
  );
}

function TaskDetailDrawer({
  task,
  projectPrefix,
  members,
  weeklySyncs,
  isMutating,
  notice,
  onQuickFieldUpdate,
  onSaveTextFields,
}: {
  task: TaskItem;
  projectPrefix: string;
  members: MemberSummary[];
  weeklySyncs: WeeklySyncItem[];
  isMutating: boolean;
  notice: string | null;
  onQuickFieldUpdate: (patch: {
    status?: TaskStatus;
    priority?: TaskPriority;
    category?: TaskCategory;
    assigneeId?: number | null;
    dueDate?: string | null;
    weeklySyncId?: number | null;
    commitmentQuote?: string | null;
  }) => void;
  onSaveTextFields: (
    title: string,
    description: string,
    commitmentQuote: string,
  ) => void;
}) {
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftDescription, setDraftDescription] = useState(task.description);
  const [draftQuote, setDraftQuote] = useState(task.commitmentQuote ?? "");

  const isTextDirty =
    draftTitle !== task.title ||
    draftDescription !== task.description ||
    (Boolean(task.weeklySyncId) && draftQuote !== (task.commitmentQuote ?? ""));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(229,229,229,0.14)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="rounded-md border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-2.5 py-1 font-[family-name:var(--font-geist)] text-xs font-medium text-[#ededed]">
            {formatTaskCode(projectPrefix, task.taskNumber)}
          </span>
          <span className="text-xs text-[#686868]">
            {task.originType === "weekly_sync"
              ? `From Weekly Sync #${task.weeklySyncSessionNumber ?? 1}`
              : "Created manually"}
          </span>
        </div>

        <select
          aria-label="Task status"
          value={task.status}
          disabled={isMutating}
          onChange={(e) =>
            onQuickFieldUpdate({
              status: e.target.value as TaskStatus,
            })
          }
          className="rounded-full border border-[rgba(229,229,229,0.2)] bg-[#0a0a0a] px-3 py-1 text-xs font-medium text-[#ededed] focus:border-[rgba(229,229,229,0.35)] focus:outline-none"
        >
          {TASK_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
          Task Title
        </label>
        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
            Assignee
          </label>
          <select
            aria-label="Assignee"
            value={task.assigneeId ?? ""}
            disabled={isMutating}
            onChange={(e) =>
              onQuickFieldUpdate({
                assigneeId: e.target.value ? Number(e.target.value) : null,
              })
            }
            className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-2.5 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
          >
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
            Priority
          </label>
          <select
            aria-label="Priority"
            value={task.priority}
            disabled={isMutating}
            onChange={(e) =>
              onQuickFieldUpdate({
                priority: e.target.value as TaskPriority,
              })
            }
            className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-2.5 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
          >
            {TASK_PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
            Category Tag
          </label>
          <select
            aria-label="Category tag"
            value={task.category}
            disabled={isMutating}
            onChange={(e) =>
              onQuickFieldUpdate({
                category: e.target.value as TaskCategory,
              })
            }
            className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-2.5 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
          >
            {TASK_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2">
        <span className="inline-flex items-center gap-2 text-xs text-[#c2c2c2]">
          <Calendar className="h-3.5 w-3.5 text-[#686868]" />
          Due Date
        </span>
        <input
          type="date"
          value={toDateInputValue(task.dueDate)}
          disabled={isMutating}
          onChange={(e) =>
            onQuickFieldUpdate({
              dueDate: e.target.value || null,
            })
          }
          className="bg-transparent font-[family-name:var(--font-geist)] text-xs text-[#ededed] focus:outline-none"
        />
      </div>

      <WeeklySyncOriginControls
        weeklySyncs={weeklySyncs}
        weeklySyncId={task.weeklySyncId}
        commitmentQuote={draftQuote}
        onSyncChange={(nextSyncId) =>
          onQuickFieldUpdate({
            weeklySyncId: nextSyncId,
            ...(nextSyncId === null ? { commitmentQuote: null } : {}),
          })
        }
        onCommitmentPick={(text) => {
          setDraftQuote(text);
          onQuickFieldUpdate({
            weeklySyncId: task.weeklySyncId,
            commitmentQuote: text,
          });
        }}
        onQuoteChange={setDraftQuote}
      />

      {task.originType === "weekly_sync" && task.commitmentQuote && (
        <div className="rounded-[10px] border border-[rgba(229,229,229,0.14)] border-l-2 border-l-[#6b62f2] bg-[#0a0a0a] p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-[#c7c3ff]">
            <span className="inline-flex items-center gap-1.5">
              <MessageSquareQuote className="h-3.5 w-3.5" />
              Weekly Commitment Quote
            </span>
            <span className="font-[family-name:var(--font-geist)] text-[#686868]">
              SYNC #{task.weeklySyncSessionNumber ?? 1}
            </span>
          </div>
          <p className="mt-2 text-[14px] italic leading-relaxed text-[#ededed]">
            &ldquo;{task.commitmentQuote}&rdquo;
          </p>
        </div>
      )}

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="text-[11px] font-medium uppercase tracking-wider text-[#686868]">
            Description
          </label>
          {notice && <span className="text-xs text-[#86efac]">{notice}</span>}
        </div>
        <textarea
          rows={5}
          value={draftDescription}
          onChange={(e) => setDraftDescription(e.target.value)}
          placeholder="Add technical scope, acceptance criteria, or execution notes..."
          className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2.5 text-[14px] leading-relaxed text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[rgba(229,229,229,0.14)] pt-4">
        <span className="text-xs text-[#686868]">
          {isTextDirty ? "Unsaved text changes" : "All changes synced"}
        </span>
        <button
          type="button"
          disabled={!isTextDirty || isMutating}
          onClick={() =>
            onSaveTextFields(draftTitle, draftDescription, draftQuote)
          }
          className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0a0a0a] transition hover:bg-[#ededed] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isMutating ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}

function CreateTaskModal({
  open,
  onClose,
  projectId,
  members,
  weeklySyncs,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  projectId: number;
  members: MemberSummary[];
  weeklySyncs: WeeklySyncItem[];
  onCreated: (task: TaskItem) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [category, setCategory] = useState<TaskCategory>("feature");
  const [assigneeId, setAssigneeId] = useState<string>(
    members[0]?.id ? String(members[0].id) : "",
  );
  const [dueDate, setDueDate] = useState("");
  const [weeklySyncId, setWeeklySyncId] = useState<number | null>(null);
  const [commitmentQuote, setCommitmentQuote] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createTaskAction({
        projectId,
        title,
        description,
        status,
        priority,
        category,
        assigneeId: assigneeId ? Number(assigneeId) : null,
        dueDate: dueDate || null,
        weeklySyncId,
        commitmentQuote: weeklySyncId ? commitmentQuote : null,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setTitle("");
      setDescription("");
      setStatus("pending");
      setPriority("medium");
      setCategory("feature");
      setDueDate("");
      setWeeklySyncId(null);
      setCommitmentQuote("");
      onCreated(res.task);
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-task-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6">
        <div className="flex items-center justify-between border-b border-[rgba(229,229,229,0.14)] pb-4">
          <h2
            id="create-task-modal-title"
            className="font-[family-name:var(--font-geist)] text-lg font-medium text-[#ededed]"
          >
            Create Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#b2b2b2] transition hover:bg-[#1f1f1f] hover:text-[#ededed]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Harden database connection pool telemetry"
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                {TASK_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                {TASK_PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Category Tag
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                {TASK_CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Assignee
              </label>
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
            />
          </div>

          <WeeklySyncOriginControls
            weeklySyncs={weeklySyncs}
            weeklySyncId={weeklySyncId}
            commitmentQuote={commitmentQuote}
            onSyncChange={(nextSyncId) => {
              setWeeklySyncId(nextSyncId);
              if (nextSyncId === null) setCommitmentQuote("");
            }}
            onCommitmentPick={(text) => {
              setCommitmentQuote(text);
              if (!title.trim()) {
                setTitle(
                  text.length > 96 ? `${text.slice(0, 93).trimEnd()}...` : text,
                );
              }
            }}
            onQuoteChange={setCommitmentQuote}
          />

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline execution steps or expected outcome..."
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-[#fca5a5]">{error}</p>}

          <div className="mt-2 flex items-center justify-end gap-2.5 border-t border-[rgba(229,229,229,0.14)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[rgba(229,229,229,0.14)] px-4 py-2 text-sm font-medium text-[#b2b2b2] transition hover:bg-[#1f1f1f] hover:text-[#ededed]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#0a0a0a] transition hover:bg-[#ededed] disabled:opacity-50"
            >
              {isPending ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
