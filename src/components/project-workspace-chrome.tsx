"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  FolderKanban,
  Pencil,
  Plus,
  Users,
} from "lucide-react";
import type { MemberSummary, ProjectSummary } from "@/actions/projects";
import { MemberAvatar } from "./axiom-brand";
import { NewProjectModal } from "./new-project-modal";

interface ProjectWorkspaceChromeProps {
  project: ProjectSummary;
  allProjects: ProjectSummary[];
  members: MemberSummary[];
  activeTab: "tasks" | "weekly-sync";
  primaryAction?: ReactNode;
  children: ReactNode;
}

export function ProjectWorkspaceChrome({
  project,
  allProjects,
  members,
  activeTab,
  primaryAction,
  children,
}: ProjectWorkspaceChromeProps) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [modalModeProject, setModalModeProject] =
    useState<ProjectSummary | null>(null);

  return (
    <div className="flex w-full flex-1 flex-col gap-5 px-4 py-4 sm:px-6 lg:px-8">
      {/* Floating Pill Navbar */}
      <header className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616]/90 px-3 py-2 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            title="Back to Projects Overview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] text-[#b2b2b2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setSwitcherOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/80 px-3.5 py-1.5 text-xs font-medium text-[#ededed] transition hover:border-[rgba(229,229,229,0.3)]"
            >
              <span className="h-2 w-2 rounded-full bg-[#4ade80]" />
              <span className="max-w-[220px] truncate">{project.name}</span>
              <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-[family-name:var(--font-geist)] text-[10px] tracking-wider text-[#b2b2b2]">
                {project.prefix}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-[#b2b2b2]" />
            </button>

            {switcherOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close project switcher"
                  onClick={() => setSwitcherOpen(false)}
                  className="fixed inset-0 z-10 cursor-default"
                />
                <div className="absolute left-0 top-full z-20 mt-2 w-72 rounded-2xl border border-[rgba(229,229,229,0.16)] bg-[#161616] p-2">
                  <p className="px-2.5 py-1.5 font-[family-name:var(--font-geist)] text-[11px] uppercase tracking-wider text-[#686868]">
                    Switch Project
                  </p>
                  <div className="flex flex-col gap-1">
                    {allProjects.map((item) => {
                      const isCurrent = item.id === project.id;
                      const href =
                        activeTab === "weekly-sync"
                          ? `/projects/${item.id}/weekly-sync`
                          : `/projects/${item.id}`;
                      return (
                        <Link
                          key={item.id}
                          href={href}
                          onClick={() => setSwitcherOpen(false)}
                          className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition ${
                            isCurrent
                              ? "bg-[#1f1f1f] text-[#ededed]"
                              : "text-[#c2c2c2] hover:bg-[#1f1f1f] hover:text-[#ededed]"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FolderKanban className="h-3.5 w-3.5 shrink-0 text-[#686868]" />
                            <span className="truncate font-medium">
                              {item.name}
                            </span>
                          </span>
                          <span className="ml-2 flex items-center gap-1.5">
                            <span className="font-[family-name:var(--font-geist)] text-[11px] text-[#686868]">
                              {item.prefix}
                            </span>
                            {isCurrent && (
                              <Check className="h-3.5 w-3.5 text-[#6b62f2]" />
                            )}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-2 flex flex-col gap-1 border-t border-[rgba(229,229,229,0.14)] pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSwitcherOpen(false);
                        setModalModeProject(null);
                        setProjectModalOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[#ededed] transition hover:bg-[#1f1f1f]"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#6b62f2]" />
                      New Project
                    </button>
                    <Link
                      href="/team"
                      onClick={() => setSwitcherOpen(false)}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-[#c2c2c2] transition hover:bg-[#1f1f1f] hover:text-[#ededed]"
                    >
                      <Users className="h-3.5 w-3.5 text-[#686868]" />
                      Manage Team Members
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Center Navigation Tabs: Phase 1 strictly keeps Tasks and Weekly Sync */}
        <nav
          aria-label="Project sections"
          className="flex items-center gap-1 rounded-full border border-[rgba(229,229,229,0.1)] bg-[#0a0a0a]/80 p-1"
        >
          <Link
            href={`/projects/${project.id}`}
            className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition ${
              activeTab === "tasks"
                ? "border border-[#6b62f2]/50 bg-[#1f1f1f] text-[#ededed]"
                : "border border-transparent text-[#b2b2b2] hover:text-[#ededed]"
            }`}
          >
            Tasks
            {activeTab === "tasks" && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 -bottom-px h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(107, 98, 242, 0.85) 50%, transparent 100%)",
                }}
              />
            )}
          </Link>
          <Link
            href={`/projects/${project.id}/weekly-sync`}
            className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition ${
              activeTab === "weekly-sync"
                ? "border border-[#6b62f2]/50 bg-[#1f1f1f] text-[#ededed]"
                : "border border-transparent text-[#b2b2b2] hover:text-[#ededed]"
            }`}
          >
            Weekly Sync
            {activeTab === "weekly-sync" && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-3 -bottom-px h-px"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(107, 98, 242, 0.85) 50%, transparent 100%)",
                }}
              />
            )}
          </Link>
        </nav>

        <div className="flex items-center gap-2">{primaryAction}</div>
      </header>

      {/* Breadcrumb strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#686868]">
        <div className="flex items-center gap-2 font-[family-name:var(--font-geist)] tracking-wide">
          <Link href="/" className="transition hover:text-[#c2c2c2]">
            WORKSPACE
          </Link>
          <span>/</span>
          <span className="text-[#c2c2c2]">
            {activeTab === "tasks" ? "TASKS & COMMITMENTS" : "WEEKLY SYNC"}
          </span>
        </div>
        <div className="flex items-center gap-4 font-[family-name:var(--font-geist)]">
          <span>
            RESOLVED: {project.completedTasks} / {project.totalTasks}
          </span>
          <span className="text-[#86efac]">
            PROGRESS: {project.progressPercent}%
          </span>
        </div>
      </div>

      {/* Project Context Header Banner */}
      <section className="flex flex-col justify-between gap-6 rounded-2xl border border-[rgba(229,229,229,0.14)] bg-[#161616] px-6 py-4 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1 lg:max-w-[70%]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-[family-name:var(--font-geist)] text-[22px] font-medium leading-tight tracking-[-0.02em] text-[#ededed]">
              {project.name}
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4ade80]/30 bg-[#4ade80]/12 px-2.5 py-0.5 text-xs font-medium text-[#86efac]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
              {project.status === "paused"
                ? "Paused"
                : project.status === "archived"
                  ? "Archived"
                  : "Active"}
            </span>
            <span className="rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-0.5 text-xs text-[#c2c2c2]">
              Area: {project.clientOrArea}
            </span>
            <span className="rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-0.5 font-[family-name:var(--font-geist)] text-xs text-[#b2b2b2]">
              ID: {project.prefix}
            </span>
            <button
              type="button"
              onClick={() => {
                setModalModeProject(project);
                setProjectModalOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-0.5 text-xs text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
            >
              <Pencil className="h-3 w-3" />
              Edit Project
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#c2c2c2]">
            {project.description}
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 border-t border-[rgba(229,229,229,0.14)] pt-4 lg:w-[30%] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MemberAvatar
                initials={project.lead.initials}
                name={project.lead.name}
                size="sm"
              />
              <div>
                <p className="text-[11px] text-[#686868]">Project Lead</p>
                <p className="text-xs font-medium text-[#ededed]">
                  {project.lead.name}
                </p>
              </div>
            </div>

            <div className="flex -space-x-1.5">
              {project.members.map((member) => (
                <MemberAvatar
                  key={member.id}
                  initials={member.initials}
                  name={`${member.name} — ${member.roleTitle}`}
                  size="xs"
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-[#686868]">Completion progress</span>
              <span className="font-[family-name:var(--font-geist)] font-medium text-[#ededed]">
                {project.completedTasks} / {project.totalTasks} tasks (
                {project.progressPercent}%)
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[#0a0a0a]">
              <div
                className="h-full rounded-full bg-[#6b62f2] transition-all duration-300"
                style={{ width: `${project.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="flex-1">{children}</div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(229,229,229,0.14)] pt-4 font-[family-name:var(--font-geist)] text-[11px] uppercase tracking-wider text-[#686868]">
        <span>AXIOM WORKSPACE · NEON LAKEBASE POSTGRES</span>
        <span className="inline-flex items-center gap-1.5 text-[#86efac]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
          SYNCED
        </span>
      </footer>

      <NewProjectModal
        open={projectModalOpen}
        onClose={() => {
          setProjectModalOpen(false);
          setModalModeProject(null);
        }}
        members={members}
        project={modalModeProject}
      />
    </div>
  );
}
