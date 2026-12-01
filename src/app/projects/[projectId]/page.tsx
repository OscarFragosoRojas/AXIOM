import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { listMembers, listProjectsWithMetrics } from "@/actions/projects";
import { listProjectTasks } from "@/actions/tasks";
import { listProjectWeeklySyncs } from "@/actions/weekly-syncs";
import { TasksWorkspace } from "@/components/tasks-workspace";

async function ProjectTasksLoader({
  projectIdPromise,
  searchParamsPromise,
}: {
  projectIdPromise: Promise<{ projectId: string }>;
  searchParamsPromise: Promise<{ task?: string }>;
}) {
  await connection();
  const [{ projectId: rawProjectId }, searchParams] = await Promise.all([
    projectIdPromise,
    searchParamsPromise,
  ]);

  const projectId = Number(rawProjectId);
  if (!Number.isInteger(projectId) || projectId <= 0) {
    notFound();
  }

  const [{ projects }, members, initialTasks, weeklySyncs] = await Promise.all(
    [
      listProjectsWithMetrics(),
      listMembers(),
      listProjectTasks(projectId),
      listProjectWeeklySyncs(projectId),
    ],
  );

  const project = projects.find((p) => p.id === projectId);
  if (!project) {
    notFound();
  }

  const selectedTaskId = searchParams.task ? Number(searchParams.task) : null;

  return (
    <TasksWorkspace
      project={project}
      allProjects={projects}
      members={members}
      initialTasks={initialTasks}
      weeklySyncs={weeklySyncs}
      initialSelectedTaskId={
        selectedTaskId && Number.isInteger(selectedTaskId)
          ? selectedTaskId
          : null
      }
    />
  );
}

export default function ProjectTasksPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams: Promise<{ task?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-1 items-center justify-center px-8 py-20 text-sm text-[#686868]">
          Loading project workspace...
        </div>
      }
    >
      <ProjectTasksLoader
        projectIdPromise={params}
        searchParamsPromise={searchParams}
      />
    </Suspense>
  );
}
