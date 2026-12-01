"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X } from "lucide-react";
import {
  createProjectAction,
  deleteProjectAction,
  updateProjectAction,
  type MemberSummary,
  type ProjectSummary,
} from "@/actions/projects";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  members: MemberSummary[];
  project?: ProjectSummary | null;
  onDeleted?: () => void;
}

export function NewProjectModal({
  open,
  onClose,
  members,
  project,
  onDeleted,
}: NewProjectModalProps) {
  if (!open) return null;

  return (
    <ProjectModalForm
      key={project ? `edit-${project.id}` : "create-new"}
      onClose={onClose}
      members={members}
      project={project}
      onDeleted={onDeleted}
    />
  );
}

function ProjectModalForm({
  onClose,
  members,
  project,
  onDeleted,
}: Omit<NewProjectModalProps, "open">) {
  const isEditing = Boolean(project);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(project?.name ?? "");
  const [prefix, setPrefix] = useState(project?.prefix ?? "");
  const [clientOrArea, setClientOrArea] = useState(project?.clientOrArea ?? "");
  const [leadId, setLeadId] = useState<number>(
    project?.lead.id ?? members[0]?.id ?? 1,
  );
  const [status, setStatus] = useState<string>(project?.status ?? "active");
  const [description, setDescription] = useState(project?.description ?? "");
  const [selectedMemberIds, setSelectedMemberIds] = useState<number[]>(() =>
    project
      ? project.members.map((m) => m.id)
      : members.map((m) => m.id),
  );
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!isEditing && !prefix) {
      const letters = value
        .replace(/[^a-zA-Z0-9\s]/g, "")
        .trim()
        .split(/\s+/)
        .map((w) => w[0] ?? "")
        .join("")
        .toUpperCase()
        .slice(0, 4);
      if (letters.length >= 2) {
        setPrefix(letters);
      }
    }
  }

  function toggleMember(memberId: number) {
    if (memberId === leadId) return;
    setSelectedMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  }

  function handleLeadChange(nextLeadId: number) {
    setLeadId(nextLeadId);
    setSelectedMemberIds((prev) =>
      prev.includes(nextLeadId) ? prev : [...prev, nextLeadId],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      if (isEditing && project) {
        const res = await updateProjectAction({
          projectId: project.id,
          name,
          prefix,
          clientOrArea,
          leadId,
          status,
          description,
          memberIds: selectedMemberIds,
        });

        if (!res.ok) {
          setError(res.error);
          return;
        }

        onClose();
        router.refresh();
        return;
      }

      const result = await createProjectAction({
        name,
        prefix,
        clientOrArea,
        leadId,
        status,
        description,
        memberIds: selectedMemberIds,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      onClose();
      router.push(`/projects/${result.projectId}`);
      router.refresh();
    });
  }

  function handleDelete() {
    if (!project) return;
    setError(null);
    startTransition(async () => {
      const res = await deleteProjectAction(project.id);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      onClose();
      if (onDeleted) {
        onDeleted();
      } else {
        router.push("/");
        router.refresh();
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6">
        <div className="flex items-center justify-between border-b border-[rgba(229,229,229,0.14)] pb-4">
          <div>
            <h2
              id="project-modal-title"
              className="font-[family-name:var(--font-geist)] text-lg font-medium tracking-[-0.01em] text-[#ededed]"
            >
              {isEditing ? `Edit Project · ${project?.prefix}` : "Configure New Project"}
            </h2>
            <p className="mt-0.5 text-xs text-[#686868]">
              {isEditing
                ? "Update project metadata, lead ownership, status, and assigned collaborators."
                : "Create an isolated workspace with consecutive task codes and weekly sync tracking."}
            </p>
          </div>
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
                Project Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Payment Gateway V2"
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Code Prefix
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={prefix}
                onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                placeholder="PGV"
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 font-[family-name:var(--font-geist)] text-sm uppercase tracking-wider text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Client / Area
              </label>
              <input
                type="text"
                value={clientOrArea}
                onChange={(e) => setClientOrArea(e.target.value)}
                placeholder="e.g. Core Operations"
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Project Lead
              </label>
              <select
                value={leadId}
                onChange={(e) => handleLeadChange(Number(e.target.value))}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Scope Description
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize key deliverables, goals, and stakeholder alignment..."
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm leading-relaxed text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-[#c2c2c2]">
              Project Collaborators ({selectedMemberIds.length})
            </label>
            <div className="grid gap-2 sm:grid-cols-2">
              {members.map((member) => {
                const isLead = member.id === leadId;
                const checked = isLead || selectedMemberIds.includes(member.id);
                return (
                  <label
                    key={member.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-xs transition ${
                      checked
                        ? "border-[rgba(229,229,229,0.28)] bg-[#1f1f1f] text-[#ededed]"
                        : "border-[rgba(229,229,229,0.12)] bg-[#0a0a0a] text-[#b2b2b2] hover:border-[rgba(229,229,229,0.22)]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={isLead}
                        onChange={() => toggleMember(member.id)}
                        className="accent-[#6b62f2]"
                      />
                      <span className="truncate font-medium">{member.name}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-[#686868]">
                      {isLead ? "Lead" : member.initials}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs text-[#fca5a5]">{error}</p>}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(229,229,229,0.14)] pt-4">
            {isEditing ? (
              confirmDelete ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleDelete}
                    className="rounded-full border border-[#f87171]/40 bg-[#f87171]/15 px-3.5 py-1.5 text-xs font-medium text-[#fca5a5] transition hover:bg-[#f87171]/25 disabled:opacity-50"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs text-[#b2b2b2] hover:text-[#ededed]"
                  >
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(229,229,229,0.14)] px-3.5 py-1.5 text-xs font-medium text-[#fca5a5] transition hover:border-[#f87171]/40 hover:bg-[#f87171]/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Project
                </button>
              )
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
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
                {isPending
                  ? isEditing
                    ? "Saving..."
                    : "Creating..."
                  : isEditing
                    ? "Save Project"
                    : "Create Project"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
