import { createFileRoute } from "@tanstack/react-router";
import { StudyPlanner } from "../components/StudyPlanner";

export const Route = createFileRoute("/study-planner")({
  head: () => ({
    meta: [
      { title: "Study Planner — MindMate AI" },
      { name: "description", content: "AI-powered personalized study planner that adapts to your schedule and performance." },
      { property: "og:title", content: "Study Planner — MindMate AI" },
      { property: "og:description", content: "Create and manage your personalized study plan with AI assistance." },
    ],
  }),
  component: StudyPlannerPage,
});

function StudyPlannerPage() {
  return <StudyPlanner />;
}
