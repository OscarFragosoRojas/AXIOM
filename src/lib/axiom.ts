import type {
  TaskCategory,
  TaskOrigin,
  TaskPriority,
  TaskStatus,
} from "@/db/schema";

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; dotClass: string; pillClass: string }
> = {
  pending: {
    label: "Pending",
    dotClass: "bg-[#a3a3a3]",
    pillClass:
      "border-[rgba(229,229,229,0.14)] bg-white/[0.04] text-[#c2c2c2]",
  },
  in_progress: {
    label: "In Progress",
    dotClass: "bg-[#6b62f2]",
    pillClass: "border-[#6b62f2]/40 bg-[#6b62f2]/15 text-[#c7c3ff]",
  },
  blocked: {
    label: "Blocked",
    dotClass: "bg-[#f59e0b]",
    pillClass: "border-[#f59e0b]/35 bg-[#f59e0b]/12 text-[#fcd34d]",
  },
  completed: {
    label: "Completed",
    dotClass: "bg-[#4ade80]",
    pillClass: "border-[#4ade80]/30 bg-[#4ade80]/12 text-[#86efac]",
  },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; badgeClass: string }
> = {
  low: {
    label: "Low",
    badgeClass: "text-[#a3a3a3]",
  },
  medium: {
    label: "Medium",
    badgeClass: "text-[#ededed]",
  },
  high: {
    label: "High",
    badgeClass: "text-[#fcd34d]",
  },
};

export const TASK_CATEGORY_META: Record<
  TaskCategory,
  { label: string; pillClass: string }
> = {
  ui_visual: {
    label: "UI / Visual",
    pillClass:
      "border-[rgba(229,229,229,0.16)] bg-transparent text-[#c2c2c2]",
  },
  logic_backend: {
    label: "Logic / Backend",
    pillClass:
      "border-[rgba(229,229,229,0.16)] bg-transparent text-[#c2c2c2]",
  },
  bug_error: {
    label: "Bug / Error",
    pillClass: "border-[#f87171]/35 bg-[#f87171]/12 text-[#fca5a5]",
  },
  feature: {
    label: "Feature",
    pillClass: "border-[#6b62f2]/40 bg-[#6b62f2]/15 text-[#c7c3ff]",
  },
  integration: {
    label: "Integration",
    pillClass:
      "border-[rgba(229,229,229,0.16)] bg-transparent text-[#c2c2c2]",
  },
  config_infra: {
    label: "Config / Infra",
    pillClass:
      "border-[rgba(229,229,229,0.16)] bg-transparent text-[#c2c2c2]",
  },
  discovery: {
    label: "Discovery",
    pillClass:
      "border-[rgba(229,229,229,0.16)] bg-transparent text-[#c2c2c2]",
  },
};

export const TASK_ORIGIN_META: Record<TaskOrigin, { label: string }> = {
  manual: { label: "Manual" },
  weekly_sync: { label: "Weekly Sync" },
};

export const TASK_STATUS_OPTIONS = Object.entries(TASK_STATUS_META).map(
  ([value, meta]) => ({
    value: value as TaskStatus,
    label: meta.label,
  }),
);

export const TASK_PRIORITY_OPTIONS = Object.entries(TASK_PRIORITY_META).map(
  ([value, meta]) => ({
    value: value as TaskPriority,
    label: meta.label,
  }),
);

export const TASK_CATEGORY_OPTIONS = Object.entries(TASK_CATEGORY_META).map(
  ([value, meta]) => ({
    value: value as TaskCategory,
    label: meta.label,
  }),
);

export function formatTaskCode(prefix: string, taskNumber: number): string {
  return `${prefix}-${String(taskNumber).padStart(2, "0")}`;
}

export function formatShortDate(isoOrDate: string | Date | null): string {
  if (!isoOrDate) return "No due date";
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "No due date";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function toDateInputValue(isoOrDate: string | Date | null): string {
  if (!isoOrDate) return "";
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export interface ParsedCommitment {
  index: string;
  text: string;
}

/** Parse numbered lines from weekly sync notes into structured commitment rows. */
export function parseCommitments(notes: string): ParsedCommitment[] {
  const lines = notes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const stripped = line.replace(/^(?:\d+[.)]|[-*•])\s*/, "").trim();
    return {
      index: String(idx + 1).padStart(2, "0"),
      text: stripped || line,
    };
  });
}
