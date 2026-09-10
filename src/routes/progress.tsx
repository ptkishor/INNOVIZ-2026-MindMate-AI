import { createFileRoute } from "@tanstack/react-router";
import { ProgressHub } from "../components/ProgressHub";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress Hub — MindMate AI" },
      { name: "description", content: "Track your achievements, earn badges, and see your study progress." },
      { property: "og:title", content: "Progress Hub — MindMate AI" },
      { property: "og:description", content: "Gamified progress tracking with XP, badges, and leaderboards." },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  return <ProgressHub />;
}
