import { createFileRoute } from "@tanstack/react-router";
import { WellnessCenter } from "../components/WellnessCenter";

export const Route = createFileRoute("/wellness")({
  head: () => ({
    meta: [
      { title: "Wellness Center — MindMate AI" },
      { name: "description", content: "Track your mood, manage stress, and access relaxation exercises." },
      { property: "og:title", content: "Wellness Center — MindMate AI" },
      { property: "og:description", content: "Mental wellness support with mood tracking and recovery mode." },
    ],
  }),
  component: WellnessPage,
});

function WellnessPage() {
  return <WellnessCenter />;
}
