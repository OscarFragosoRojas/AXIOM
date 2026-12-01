import { Suspense } from "react";
import { connection } from "next/server";
import { listMembers, listProjectsWithMetrics } from "@/actions/projects";
import { ProjectsDashboard } from "@/components/projects-dashboard";

async function DashboardLoader() {
  await connection();
  const [{ projects, kpis }, members] = await Promise.all([
    listProjectsWithMetrics(),
    listMembers(),
  ]);

  return (
    <ProjectsDashboard projects={projects} kpis={kpis} members={members} />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-1 items-center justify-center px-8 py-20 text-sm text-[#686868]">
          Loading Axiom projects from Neon...
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}
