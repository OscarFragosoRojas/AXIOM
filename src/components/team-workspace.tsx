"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  FolderKanban,
  Mail,
  Plus,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  createMemberAction,
  deleteMemberAction,
  updateMemberAction,
  type MemberDetail,
} from "@/actions/members";
import type { ProjectSummary } from "@/actions/projects";
import { formatShortDate } from "@/lib/axiom";
import { MemberAvatar } from "./axiom-brand";
import { PortfolioNavbar } from "./portfolio-navbar";

interface TeamWorkspaceProps {
  initialMembers: MemberDetail[];
  projects: ProjectSummary[];
}

export function TeamWorkspace({
  initialMembers,
  projects,
}: TeamWorkspaceProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(
    initialMembers[0]?.id ?? null,
  );
  const [addModalOpen, setAddModalOpen] = useState(false);

  const filteredMembers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return initialMembers;
    return initialMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(term) ||
        m.email.toLowerCase().includes(term) ||
        m.roleTitle.toLowerCase().includes(term) ||
        m.initials.toLowerCase().includes(term),
    );
  }, [initialMembers, search]);

  const selectedMember =
    filteredMembers.find((m) => m.id === selectedMemberId) ??
    filteredMembers[0] ??
    null;

  return (
    <div className="flex w-full flex-1 flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8">
      <PortfolioNavbar
        activeSection="team"
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search members by name, role, or email..."
        primaryAction={
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0a0a0a] transition hover:bg-[#ededed]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Member
          </button>
        }
      />

      <section className="flex flex-wrap items-end justify-between gap-4 pt-2">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616] px-3 py-1 font-[family-name:var(--font-geist)] text-[11px] uppercase tracking-wider text-[#c2c2c2]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6b62f2]" />
            Team Directory · {initialMembers.length} Members
          </div>
          <h1 className="mt-3 font-[family-name:var(--font-geist)] text-2xl font-medium tracking-[-0.02em] text-[#ededed]">
            Team Members
          </h1>
          <p className="mt-1 text-sm text-[#c2c2c2]">
            Manage collaborator profiles, role titles, initials, and workload
            visibility across all projects.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616] px-4 py-2 text-xs font-medium text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
        >
          Back to Projects
        </Link>
      </section>

      <div className="flex flex-1 flex-col gap-5 lg:flex-row lg:items-start">
        {/* Left: Members Directory Table/List */}
        <section className="min-w-0 flex-1 overflow-hidden rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616]">
          <div className="flex items-center justify-between border-b border-[rgba(229,229,229,0.14)] px-5 py-3.5">
            <h2 className="font-[family-name:var(--font-geist)] text-sm font-medium text-[#ededed]">
              Collaborators ({filteredMembers.length})
            </h2>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[rgba(229,229,229,0.14)] px-3 py-1 text-xs font-medium text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
            >
              <Plus className="h-3 w-3" />
              New Member
            </button>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium text-[#ededed]">
                No team members match your search
              </p>
              <p className="mt-1 text-xs text-[#686868]">
                Clear the search input or add a new collaborator.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[rgba(229,229,229,0.14)]">
              {filteredMembers.map((member) => {
                const isSelected = selectedMember?.id === member.id;
                return (
                  <li
                    key={member.id}
                    onClick={() => setSelectedMemberId(member.id)}
                    className={`cursor-pointer px-5 py-4 transition ${
                      isSelected ? "bg-[#1f1f1f]" : "hover:bg-[#1f1f1f]/70"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <MemberAvatar
                          initials={member.initials}
                          name={member.name}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-sm font-medium text-[#ededed]">
                              {member.name}
                            </p>
                            <span className="rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-0.5 text-[11px] text-[#c2c2c2]">
                              {member.roleTitle}
                            </span>
                            {member.leadingProjectCount > 0 && (
                              <span className="rounded-full border border-[#6b62f2]/40 bg-[#6b62f2]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#c7c3ff]">
                                Lead ({member.leadingProjectCount})
                              </span>
                            )}
                          </div>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#686868]">
                            <Mail className="h-3 w-3" />
                            <span>{member.email}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-[#c2c2c2]">
                        <div className="text-right">
                          <p className="font-[family-name:var(--font-geist)] text-xs font-medium text-[#ededed]">
                            {member.assignedTaskCount} tasks
                          </p>
                          <p className="text-[11px] text-[#686868]">
                            {member.completedTaskCount} completed
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right: Edit Member Panel */}
        <aside className="w-full shrink-0 rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6 lg:sticky lg:top-24 lg:w-[460px]">
          {!selectedMember ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#ededed]">
                No member selected
              </p>
              <p className="mt-1 text-xs text-[#686868]">
                Select a team member from the directory to inspect and edit
                their profile.
              </p>
            </div>
          ) : (
            <MemberDetailEditor
              key={selectedMember.id}
              member={selectedMember}
              projects={projects}
              onSaved={() => router.refresh()}
              onDeleted={() => {
                setSelectedMemberId(null);
                router.refresh();
              }}
            />
          )}
        </aside>
      </div>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(229,229,229,0.14)] pt-4 font-[family-name:var(--font-geist)] text-[11px] uppercase tracking-wider text-[#686868]">
        <span>AXIOM WORKSPACE · NEON LAKEBASE POSTGRES</span>
        <span className="inline-flex items-center gap-1.5 text-[#86efac]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
          SYNCED
        </span>
      </footer>

      <AddMemberModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={(created) => {
          setSelectedMemberId(created.id);
          router.refresh();
        }}
      />
    </div>
  );
}

function MemberDetailEditor({
  member,
  projects,
  onSaved,
  onDeleted,
}: {
  member: MemberDetail;
  projects: ProjectSummary[];
  onSaved: () => void;
  onDeleted: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(member.name);
  const [email, setEmail] = useState(member.email);
  const [roleTitle, setRoleTitle] = useState(member.roleTitle);
  const [initials, setInitials] = useState(member.initials);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isDirty =
    name !== member.name ||
    email !== member.email ||
    roleTitle !== member.roleTitle ||
    initials !== member.initials;

  const memberProjects = projects.filter(
    (p) => p.lead.id === member.id || member.projectIds.includes(p.id),
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    startTransition(async () => {
      const res = await updateMemberAction({
        memberId: member.id,
        name,
        email,
        roleTitle,
        initials,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setNotice("Member updated");
      onSaved();
    });
  }

  function handleDelete() {
    setError(null);
    setNotice(null);

    startTransition(async () => {
      const res = await deleteMemberAction(member.id);
      if (!res.ok) {
        setError(res.error);
        setConfirmDelete(false);
        return;
      }
      onDeleted();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(229,229,229,0.14)] pb-4">
        <div className="flex items-center gap-3">
          <MemberAvatar initials={initials || member.initials} name={name} size="md" />
          <div>
            <h3 className="font-[family-name:var(--font-geist)] text-base font-medium text-[#ededed]">
              {member.name}
            </h3>
            <p className="text-xs text-[#686868]">
              Added {formatShortDate(member.createdAt)}
            </p>
          </div>
        </div>

        {notice && (
          <span className="inline-flex items-center gap-1 text-xs text-[#86efac]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {notice}
          </span>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-3">
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
            Initials
          </label>
          <input
            type="text"
            required
            maxLength={3}
            value={initials}
            onChange={(e) => setInitials(e.target.value.toUpperCase())}
            className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-center font-[family-name:var(--font-geist)] text-sm uppercase text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
          Email
        </label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-[#686868]">
          Role Title
        </label>
        <input
          type="text"
          required
          value={roleTitle}
          onChange={(e) => setRoleTitle(e.target.value)}
          className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
        />
      </div>

      <div className="rounded-[12px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 p-4">
        <p className="text-[11px] font-medium uppercase tracking-wider text-[#686868]">
          Project Assignments ({memberProjects.length})
        </p>
        {memberProjects.length === 0 ? (
          <p className="mt-2 text-xs text-[#686868]">
            Not linked to any projects yet.
          </p>
        ) : (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {memberProjects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616] px-3 py-1 text-xs text-[#ededed] transition hover:border-[rgba(229,229,229,0.3)]"
              >
                <FolderKanban className="h-3 w-3 text-[#686868]" />
                <span>{project.name}</span>
                {project.lead.id === member.id && (
                  <span className="text-[10px] text-[#c7c3ff]">· Lead</span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-[#fca5a5]">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(229,229,229,0.14)] pt-4">
        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={handleDelete}
              className="rounded-full border border-[#f87171]/40 bg-[#f87171]/15 px-3.5 py-1.5 text-xs font-medium text-[#fca5a5] transition hover:bg-[#f87171]/25 disabled:opacity-50"
            >
              Confirm Remove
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
            Remove
          </button>
        )}

        <button
          type="submit"
          disabled={!isDirty || isPending}
          className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0a0a0a] transition hover:bg-[#ededed] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isPending ? "Saving..." : "Save Member"}
        </button>
      </div>
    </form>
  );
}

function AddMemberModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (member: MemberDetail) => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [initials, setInitials] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  function handleNameChange(value: string) {
    setName(value);
    if (!initials) {
      const derived = value
        .trim()
        .split(/\s+/)
        .map((p) => p[0] ?? "")
        .join("")
        .toUpperCase()
        .slice(0, 2);
      if (derived) setInitials(derived);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createMemberAction({
        name,
        email,
        roleTitle,
        initials,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setName("");
      setEmail("");
      setRoleTitle("");
      setInitials("");
      onCreated(res.member);
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-member-modal-title"
    >
      <div className="w-full max-w-md rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6">
        <div className="flex items-center justify-between border-b border-[rgba(229,229,229,0.14)] pb-4">
          <h2
            id="add-member-modal-title"
            className="font-[family-name:var(--font-geist)] text-lg font-medium text-[#ededed]"
          >
            Add Team Member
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
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Sophia Lin"
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
                Initials
              </label>
              <input
                type="text"
                maxLength={3}
                value={initials}
                onChange={(e) => setInitials(e.target.value.toUpperCase())}
                placeholder="SL"
                className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-center font-[family-name:var(--font-geist)] text-sm uppercase text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="sophia@axiom.dev"
              className="w-full rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] px-3 py-2 text-sm text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#c2c2c2]">
              Role Title
            </label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g. Product Designer"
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
              {isPending ? "Adding..." : "Add Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
