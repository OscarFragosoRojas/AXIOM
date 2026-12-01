"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  FolderKanban,
  Pencil,
  Plus,
  User,
} from "lucide-react";
import type {
  MemberSummary,
  PortfolioMetrics,
  ProjectSummary,
} from "@/actions/projects";
import { formatShortDate } from "@/lib/axiom";
import { MemberAvatar } from "./axiom-brand";
import { NewProjectModal } from "./new-project-modal";
import { PortfolioNavbar } from "./portfolio-navbar";

interface ProjectsDashboardProps {
  projects: ProjectSummary[];
  kpis: PortfolioMetrics;
  members: MemberSummary[];
}

function getProjectStatusBadge(status: string): {
  label: string;
  dotClass: string;
  pillClass: string;
} {
  if (status === "paused") {
    return {
      label: "Paused",
      dotClass: "bg-[#f59e0b]",
      pillClass: "border-[#f59e0b]/35 bg-[#f59e0b]/12 text-[#fcd34d]",
    };
  }
  if (status === "archived") {
    return {
      label: "Archived",
      dotClass: "bg-[#a3a3a3]",
      pillClass:
        "border-[rgba(229,229,229,0.16)] bg-white/[0.04] text-[#c2c2c2]",
    };
  }
  return {
    label: "Active",
    dotClass: "bg-[#4ade80]",
    pillClass: "border-[#4ade80]/30 bg-[#4ade80]/12 text-[#86efac]",
  };
}

export function ProjectsDashboard({
  projects,
  kpis,
  members,
}: ProjectsDashboardProps) {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectSummary | null>(
    null,
  );

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.prefix.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.clientOrArea.toLowerCase().includes(term) ||
        p.lead.name.toLowerCase().includes(term),
    );
  }, [projects, search]);

  function openCreateModal() {
    setEditingProject(null);
    setModalOpen(true);
  }

  function openEditModal(project: ProjectSummary) {
    setEditingProject(project);
    setModalOpen(true);
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8">
      <PortfolioNavbar
        activeSection="projects"
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search projects, prefixes, or leads..."
        primaryAction={
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0a0a0a] transition hover:bg-[#ededed]"
          >
            <Plus className="h-3.5 w-3.5" />
            New Project
          </button>
        }
      />

      {/* Hero Title */}
      <section className="flex flex-wrap items-end justify-between gap-4 pt-2">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616] px-3 py-1 font-[family-name:var(--font-geist)] text-[11px] uppercase tracking-wider text-[#c2c2c2]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
            Active Sync · Neon Postgres
          </div>
          <h1 className="mt-3 font-[family-name:var(--font-geist)] text-2xl font-medium tracking-[-0.02em] text-[#ededed]">
            Projects Overview
          </h1>
          <p className="mt-1 text-sm text-[#c2c2c2]">
            Centralized supervision of engineering workflows, weekly sync
            commitments, and verifiable execution.
          </p>
        </div>

        <Link
          href="/team"
          className="inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616] px-4 py-2 text-xs font-medium text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
        >
          Manage Team ({members.length})
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* 4-Column KPI Summary Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Projects"
          value={String(kpis.activeProjects).padStart(2, "0")}
          accent={`${projects.length} total`}
          accentClass="text-[#86efac]"
          detail="Live in Neon production branch"
        />
        <KpiCard
          label="Open Tasks"
          value={String(kpis.openTasks).padStart(2, "0")}
          accent={`/ ${kpis.totalTasks} total`}
          accentClass="text-[#686868]"
          detail="Pending, in progress, or blocked"
        />
        <KpiCard
          label="Weekly Commitments"
          value={String(kpis.weeklyCommitments).padStart(2, "0")}
          accent="Sync-linked"
          accentClass="text-[#c7c3ff]"
          detail="Converted from Weekly Sync sessions"
        />
        <KpiCard
          label="Completion Rate"
          value={`${kpis.completionRate}%`}
          accent="Verified"
          accentClass="text-[#86efac]"
          detail={`${kpis.totalTasks - kpis.openTasks} of ${kpis.totalTasks} tasks completed`}
        />
      </section>

      {/* Full-Width Editorial Projects Grid */}
      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredProjects.map((project) => {
          const statusBadge = getProjectStatusBadge(project.status);
          return (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-[20px] border border-[rgba(229,229,229,0.14)] bg-[#161616] p-6 transition hover:border-[rgba(229,229,229,0.24)]"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a] text-[#ededed]">
                      <FolderKanban className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-[family-name:var(--font-geist)] text-lg font-medium tracking-[-0.01em] text-[#ededed]">
                        {project.name}
                      </h2>
                      <p className="mt-0.5 font-[family-name:var(--font-geist)] text-xs text-[#686868]">
                        ID: {project.prefix}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      aria-label={`Edit ${project.name}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-1 text-[11px] font-medium text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge.pillClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${statusBadge.dotClass}`}
                      />
                      {statusBadge.label}
                    </span>
                  </div>
                </div>

                <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-[#c2c2c2]">
                  {project.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#c2c2c2]">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-1">
                    Area:{" "}
                    <strong className="font-medium text-[#ededed]">
                      {project.clientOrArea}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-1">
                    <Calendar className="h-3 w-3 text-[#686868]" />
                    Latest sync:{" "}
                    <strong className="font-medium text-[#ededed]">
                      {project.latestMeetingDate
                        ? formatShortDate(project.latestMeetingDate)
                        : "None yet"}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/60 px-2.5 py-1">
                    <User className="h-3 w-3 text-[#686868]" />
                    Lead:{" "}
                    <strong className="font-medium text-[#ededed]">
                      {project.lead.name}
                    </strong>
                  </span>
                </div>

                <div className="mt-5 rounded-[12px] border border-[rgba(229,229,229,0.12)] bg-[#0a0a0a]/60 p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#c2c2c2]">Execution Progress</span>
                    <span className="font-[family-name:var(--font-geist)] font-medium text-[#ededed]">
                      {project.progressPercent}% complete
                    </span>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#1f1f1f]">
                    <div
                      className="h-full rounded-full bg-[#6b62f2] transition-all duration-300"
                      style={{ width: `${project.progressPercent}%` }}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#c2c2c2]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ededed]" />
                      {project.totalTasks} Tasks ({project.openTasks} open)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#6b62f2]" />
                      {project.weeklySyncCount} Weekly Syncs
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
                      {project.completedTasks} Completed
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4 border-t border-[rgba(229,229,229,0.1)] pt-4">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5">
                    {project.members.slice(0, 4).map((member) => (
                      <MemberAvatar
                        key={member.id}
                        initials={member.initials}
                        name={`${member.name} — ${member.roleTitle}`}
                        size="xs"
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#686868]">
                    {project.members.length} collaborators
                  </span>
                </div>

                <Link
                  href={`/projects/${project.id}`}
                  className="inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.2)] bg-[#1f1f1f] px-4 py-1.5 text-xs font-medium text-[#ededed] transition hover:border-[rgba(229,229,229,0.35)] hover:bg-white hover:text-[#0a0a0a]"
                >
                  Open workspace
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          );
        })}

        {/* Dashed + New Project Slot */}
        <div className="flex min-h-[290px] flex-col items-center justify-center rounded-[20px] border border-dashed border-[rgba(229,229,229,0.2)] bg-[#0a0a0a] p-8 text-center">
          <button
            type="button"
            onClick={openCreateModal}
            aria-label="Create new project"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[rgba(229,229,229,0.14)] bg-[#161616] text-[#c2c2c2] transition hover:border-[rgba(229,229,229,0.3)] hover:text-[#ededed]"
          >
            <Plus className="h-5 w-5" />
          </button>
          <h3 className="mt-4 font-[family-name:var(--font-geist)] text-base font-medium text-[#ededed]">
            Available slot for next project
          </h3>
          <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#686868]">
            Designed to scale across multiple initiatives with dedicated task
            numbering, member assignments, and weekly commitment logs.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-[rgba(229,229,229,0.2)] bg-[#161616] px-4 py-2 text-xs font-medium text-[#ededed] transition hover:border-[rgba(229,229,229,0.35)] hover:bg-[#1f1f1f]"
          >
            <Plus className="h-3.5 w-3.5" />
            Configure New Space
          </button>
        </div>
      </section>

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(229,229,229,0.14)] pt-4 font-[family-name:var(--font-geist)] text-[11px] uppercase tracking-wider text-[#686868]">
        <span>AXIOM WORKSPACE · NEON LAKEBASE POSTGRES</span>
        <span className="inline-flex items-center gap-1.5 text-[#86efac]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
          SYNCED
        </span>
      </footer>

      <NewProjectModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProject(null);
        }}
        members={members}
        project={editingProject}
      />
    </div>
  );
}

function KpiCard({
  label,
  value,
  accent,
  accentClass,
  detail,
}: {
  label: string;
  value: string;
  accent: string;
  accentClass: string;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-[rgba(229,229,229,0.14)] bg-[#161616] p-5">
      <p className="text-xs font-medium text-[#c2c2c2]">{label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-[family-name:var(--font-geist)] text-2xl font-medium tracking-[-0.02em] text-[#ededed]">
          {value}
        </span>
        <span className={`text-xs font-medium ${accentClass}`}>{accent}</span>
      </div>
      <p className="mt-2 text-xs text-[#686868]">{detail}</p>
    </div>
  );
}
