"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Plus,
  X,
} from "lucide-react";
import type { MemberSummary, ProjectSummary } from "@/actions/projects";
import {
  convertCommitmentToTaskAction,
  createWeeklySyncAction,
  type WeeklySyncItem,
} from "@/actions/weekly-syncs";
import {
  formatShortDate,
  formatTaskCode,
  parseCommitments,
  TASK_STATUS_META,
} from "@/lib/axiom";
import { ProjectWorkspaceChrome } from "./project-workspace-chrome";

interface WeeklySyncWorkspaceProps {
  project: ProjectSummary;
  allProjects: ProjectSummary[];
  members: MemberSummary[];
  initialSessions: WeeklySyncItem[];
}

export function WeeklySyncWorkspace({
  project,
  allProjects,
  members,
  initialSessions,
}: WeeklySyncWorkspaceProps) {
  const router = useRouter();
  const [sessions, setSessions] = useState<WeeklySyncItem[]>(initialSessions);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(
    initialSessions[0]?.id ?? null,
  );
  const [newSessionOpen, setNewSessionOpen] = useState(false);
  const [convertingIndex, setConvertingIndex] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedSession =
    sessions.find((s) => s.id === selectedSessionId) ?? sessions[0] ?? null;

  const commitments = selectedSession
    ? parseCommitments(selectedSession.notes)
    : [];

  async function handleConvertCommitment(
    sessionId: number,
    index: string,
    commitmentText: string,
  ) {
    setConvertingIndex(index);
    setFeedback(null);

    try {
      const res = await convertCommitmentToTaskAction({
        projectId: project.id,
        weeklySyncId: sessionId,
        commitmentText,
      });
      if (!res.ok) {
        setFeedback(res.error);
        return;
      }

      setSessions((prev) =>
        prev.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                linkedTasks: [...session.linkedTasks, res.task],
              }
            : session,
        ),
      );
      setFeedback(
        `Created ${formatTaskCode(project.prefix, res.task.taskNumber)} from commitment ${index}.`,
      );
      router.refresh();
    } finally {
      setConvertingIndex(null);
    }
  }

  return (
    <ProjectWorkspaceChrome
      project={project}
      allProjects={allProjects}
      members={members}
      activeTab="weekly-sync"
      primaryAction={
        <button
          type="button"
          onClick={() => setNewSessionOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0a0a0a] transition hover:bg-[#ededed]"
        >
          <Plus className="h-3.5 w-3.5" />
          New Session
        </button>
      }
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {/* Left: Sessions List */}
        <aside className="w-full shrink-0 rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-4 lg:w-[340px]">
          <div className="flex items-center justify-between border-b border-[rgba(229,229,229,0.14)] pb-3">
            <h2 className="font-[family-name:var(--font-geist)] text-sm font-medium text-[#ededed]">
              Sync Sessions ({sessions.length})
            </h2>
            <button
              type="button"
              onClick={() => setNewSessionOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[rgba(229,229,229,0.14)] px-2.5 py-1 text-xs font-medium text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
            >
              <Plus className="h-3 w-3" />
              Add
            </button>
          </div>

          {sessions.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#686868]">
              No weekly sync sessions recorded yet.
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {sessions.map((session) => {
                const isSelected = selectedSession?.id === session.id;
                const count = parseCommitments(session.notes).length;

                return (
                  <li key={session.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSessionId(session.id);
                        setFeedback(null);
                      }}
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        isSelected
                          ? "border-[#6b62f2]/50 bg-[#1f1f1f]"
                          : "border-[rgba(229,229,229,0.1)] bg-[#0a0a0a]/60 hover:border-[rgba(229,229,229,0.22)] hover:bg-[#1f1f1f]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-geist)] text-xs font-medium text-[#c7c3ff]">
                          Session #{String(session.sessionNumber).padStart(2, "0")}
                        </span>
                        <span className="font-[family-name:var(--font-geist)] text-[11px] text-[#686868]">
                          {formatShortDate(session.meetingDate)}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-sm font-medium text-[#ededed]">
                        {session.title}
                      </p>
                      <div className="mt-2.5 flex items-center gap-3 text-xs text-[#686868]">
                        <span>{count} commitments</span>
                        <span>·</span>
                        <span>{session.linkedTasks.length} linked tasks</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Right: Numbered Commitments */}
        <section className="min-w-0 flex-1 rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6">
          {!selectedSession ? (
            <div className="py-16 text-center">
              <p className="text-sm font-medium text-[#ededed]">
                No session selected
              </p>
              <p className="mt-1 text-xs text-[#686868]">
                Create your first Weekly Sync session to log agreements and
                convert commitments into tasks.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[rgba(229,229,229,0.14)] pb-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full border border-[#6b62f2]/40 bg-[#6b62f2]/15 px-3 py-0.5 font-[family-name:var(--font-geist)] text-xs font-medium text-[#c7c3ff]">
                      Session #
                      {String(selectedSession.sessionNumber).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#686868]">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatShortDate(selectedSession.meetingDate)}
                    </span>
                  </div>
                  <h2 className="mt-3 font-[family-name:var(--font-geist)] text-xl font-medium tracking-[-0.01em] text-[#ededed]">
                    {selectedSession.title}
                  </h2>
                </div>

                {feedback && (
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#4ade80]/30 bg-[#4ade80]/12 px-3 py-1 text-xs font-medium text-[#86efac]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {feedback}
                  </div>
                )}
              </div>

              <div className="mt-5">
                <p className="mb-3 font-[family-name:var(--font-geist)] text-xs uppercase tracking-wider text-[#686868]">
                  Numbered Commitments ({commitments.length})
                </p>

                {commitments.length === 0 ? (
                  <p className="py-8 text-sm text-[#686868]">
                    No commitments recorded in this session.
                  </p>
                ) : (
                  <ul className="divide-y divide-[rgba(229,229,229,0.14)] rounded-2xl border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60">
                    {commitments.map((commitment) => {
                      const matchingTasks = selectedSession.linkedTasks.filter(
                        (t) => t.commitmentQuote === commitment.text,
                      );
                      const isConverting = convertingIndex === commitment.index;

                      return (
                        <li
                          key={commitment.index}
                          className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-start"
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-4">
                            <span className="mt-0.5 font-[family-name:var(--font-geist)] text-sm font-medium text-[#c2c2c2]">
                              {commitment.index}
                            </span>

                            <div className="min-w-0 flex-1">
                              <p className="text-[15px] leading-relaxed text-[#ededed]">
                                {commitment.text}
                              </p>

                              {matchingTasks.length > 0 && (
                                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                                  {matchingTasks.map((linked) => {
                                    const code = formatTaskCode(
                                      project.prefix,
                                      linked.taskNumber,
                                    );
                                    const meta =
                                      TASK_STATUS_META[linked.status];
                                    return (
                                      <Link
                                        key={linked.id}
                                        href={`/projects/${project.id}?task=${linked.id}`}
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition hover:border-[rgba(229,229,229,0.35)] ${meta.pillClass}`}
                                      >
                                        <span className="font-[family-name:var(--font-geist)]">
                                          {code}
                                        </span>
                                        <span>·</span>
                                        <span>{meta.label}</span>
                                        <ArrowUpRight className="h-3 w-3" />
                                      </Link>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isConverting}
                            onClick={() =>
                              handleConvertCommitment(
                                selectedSession.id,
                                commitment.index,
                                commitment.text,
                              )
                            }
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[rgba(229,229,229,0.2)] bg-[#161616] px-3.5 py-1.5 text-xs font-medium text-[#ededed] transition hover:border-[rgba(229,229,229,0.35)] hover:bg-white hover:text-[#0a0a0a] disabled:opacity-50"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            {isConverting
                              ? "Converting..."
                              : "Convert to task"}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <NewSessionModal
        open={newSessionOpen}
        onClose={() => setNewSessionOpen(false)}
        projectId={project.id}
        onCreated={(created) => {
          setSessions((prev) => [created, ...prev]);
          setSelectedSessionId(created.id);
          setFeedback(
            `Logged Session #${String(created.sessionNumber).padStart(2, "0")}.`,
          );
          router.refresh();
        }}
      />
    </ProjectWorkspaceChrome>
  );
}

function NewSessionModal({
  open,
  onClose,
  projectId,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  projectId: number;
  onCreated: (session: WeeklySyncItem) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [meetingDate, setMeetingDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createWeeklySyncAction({
        projectId,
        title,
        meetingDate,
        notes,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setTitle("");
      setNotes("");
      onCreated(res.session);
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-session-modal-title"
    >
      <div className="w-full max-w-lg rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6">
        <div className="flex items-center justify-between border-b border-[rgba(229,229,229,0.14)] pb-4">
          <h2
            id="new-session-modal-title"
            className="font-[family-name:var(--font-geist)] text-lg font-medium text-[#ededed]"
          >
            New Weekly Sync Session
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
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Session Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sprint Review & Rollout Commitments"
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Meeting Date
              </label>
              <input
                type="date"
                required
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-xs text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Commitments (one per line)
            </label>
            <textarea
              required
              rows={5}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                "01. Finalize API rate limiting middleware before Thursday.\n02. Audit staging Postgres indexes and verify latency."
              }
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm leading-relaxed text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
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
              {isPending ? "Saving..." : "Save Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
