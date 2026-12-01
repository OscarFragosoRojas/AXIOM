import { Suspense } from "react";
import { connection } from "next/server";
import { listMembersWithStats } from "@/actions/members";
import { listProjectsWithMetrics } from "@/actions/projects";
import { TeamWorkspace } from "@/components/team-workspace";

async function TeamLoader() {
  await connection();
  const [members, { projects }] = await Promise.all([
    listMembersWithStats(),
    listProjectsWithMetrics(),
  ]);

  return <TeamWorkspace initialMembers={members} projects={projects} />;
}

export default function TeamPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full flex-1 items-center justify-center px-8 py-20 text-sm text-[#686868]">
          Loading team directory from Neon...
        </div>
      }
    >
      <TeamLoader />
    </Suspense>
  );
}
