import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { listMembers, listProjectsWithMetrics } from "@/actions/projects";
import { listProjectWeeklySyncs } from "@/actions/weekly-syncs";
import { WeeklySyncWorkspace } from "@/components/weekly-sync-workspace";

async function WeeklySyncLoader({
  projectIdPromise,
}: {
  projectIdPromise: Promise<{ projectId: string }>;
}) {
  await connection();
  const { projectId: rawProjectId } = await projectIdPromise;

  const projectId = Number(rawProjectId);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    notFound();
  }

  const [{ projects }, members, initialSessions] = await Promise.all([
    listProjectsWithMetrics(),
    listMembers(),
    listProjectWeeklySyncs(projectId),
  ]);

  const project = projects.find((p) => p.id === projectId);
  if (!project) {
    notFound();
  }

  return (
    <WeeklySyncWorkspace
      project={project}
      allProjects={projects}
      members={members}
      initialSessions={initialSessions}
    />
  );
}

export default function ProjectWeeklySyncPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-1 items-center justify-center px-8 py-20 text-sm text-[#686868]">
          Loading weekly sync sessions...
        </div>
      }
    >
      <WeeklySyncLoader projectIdPromise={params} />
    </Suspense>
  );
}
