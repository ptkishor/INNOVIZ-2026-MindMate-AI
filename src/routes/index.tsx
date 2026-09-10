import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { StatsRow, TodaySchedule, MoodTracker, WeeklyProgress, RecoveryBanner, useDashboardData } from "../components/DashboardWidgets";
import { useAuth } from "../integrations/supabase/AuthContext";
import { supabase } from "../integrations/supabase/client";
import mindmateIcon from "../assets/mindmate-icon.svg?url";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MindMate AI — Smart Study & Wellness Platform" },
      { name: "description", content: "AI-powered student platform combining personalized study plans (Gemini) with mental wellness support (Grok)." },
      { property: "og:title", content: "MindMate AI — Smart Study & Wellness Platform" },
      { property: "og:description", content: "Study smarter, feel better." },
    ],
  }),
  component: IndexPage,
});

// ─── Landing / Splash Page ───────────────────────────────────────────────────

function LandingPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#ffffff",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
      }}
    >
      {/* Top Navbar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "20px 32px",
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <img src={mindmateIcon} alt="MindMate" style={{ width: "40px", height: "40px" }} />
        </div>
        {/* Hamburger */}
        <button
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            padding: "4px",
          }}
          aria-label="Menu"
        >
          <span style={{ display: "block", width: "24px", height: "2.5px", backgroundColor: "#1a1a2e", borderRadius: "2px" }} />
          <span style={{ display: "block", width: "24px", height: "2.5px", backgroundColor: "#1a1a2e", borderRadius: "2px" }} />
        </button>
      </div>

      {/* Big decorative circle in background */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "520px",
          height: "520px",
          borderRadius: "50%",
          backgroundColor: "#f0f0f0",
          zIndex: 0,
        }}
      />

      {/* Left arrow */}
      <button
        style={{
          position: "absolute",
          left: "40px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          border: "none",
          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 10,
          fontSize: "22px",
          color: "#3b5bdb",
          fontWeight: "bold",
        }}
        aria-label="Previous"
      >
        ‹
      </button>

      {/* Right arrow */}
      <button
        style={{
          position: "absolute",
          right: "40px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          border: "none",
          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 10,
          fontSize: "22px",
          color: "#3b5bdb",
          fontWeight: "bold",
        }}
        aria-label="Next"
      >
        ›
      </button>

      {/* Main Content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          zIndex: 5,
          textAlign: "center",
          paddingBottom: "60px",
        }}
      >
        {/* Welcome To */}
        <p
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: "#1a1a2e",
            margin: "0 0 8px 0",
            letterSpacing: "0.5px",
          }}
        >
          Welcome To
        </p>

        {/* INNOVIZ 2026 */}
        <h1
          style={{
            fontSize: "clamp(60px, 10vw, 100px)",
            fontWeight: "800",
            color: "#3b5bdb",
            margin: "0 0 28px 0",
            lineHeight: 1.1,
            letterSpacing: "-1px",
          }}
        >
          INNOVIZ 2026
        </h1>

        {/* Team Members */}
        <div style={{ textAlign: "left", marginBottom: "36px" }}>
          <p
            style={{
              fontSize: "20px",
              fontWeight: "600",
              color: "#1a1a2e",
              margin: "0 0 12px 0",
            }}
          >
            TEAMS :-
          </p>
          <ul style={{ listStyle: "disc", paddingLeft: "24px", margin: 0 }}>
            {["Prashant Kishor", "Harshit Kumar", "Rajveer Kumar", "Pushkar Sharan"].map((name) => (
              <li
                key={name}
                style={{
                  fontSize: "18px",
                  color: "#1a1a2e",
                  marginBottom: "6px",
                  fontWeight: "400",
                }}
              >
                {name}
              </li>
            ))}
          </ul>
        </div>

        {/* Continue Button */}
        <Link
          to="/auth"
          id="landing-continue-btn"
          style={{
            display: "inline-block",
            backgroundColor: "#3b5bdb",
            color: "#ffffff",
            padding: "14px 48px",
            borderRadius: "50px",
            fontSize: "18px",
            fontWeight: "600",
            textDecoration: "none",
            boxShadow: "0 4px 18px rgba(59, 91, 219, 0.35)",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(59, 91, 219, 0.45)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
            (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 18px rgba(59, 91, 219, 0.35)";
          }}
        >
          Continue
        </Link>
      </div>
    </div>
  );
}

// ─── Dashboard (shown after login) ───────────────────────────────────────────

function Dashboard() {
  const { user } = useAuth();
  const { stats, todayTasks, weekData, toggleTask, refresh } = useDashboardData();
  const [name, setName] = useState("Student");

  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("name")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.name) setName(data.name.split(" ")[0]);
      });
  }, [user]);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          {greeting}, {name} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Here's your daily overview
        </p>
      </div>
      <RecoveryBanner recovery={stats.recovery} />
      <StatsRow stats={stats} />
      <div className="grid gap-6 lg:grid-cols-2">
        <TodaySchedule tasks={todayTasks} onToggle={toggleTask} />
        <div className="space-y-6">
          <MoodTracker onLogged={refresh} />
          <WeeklyProgress data={weekData} />
        </div>
      </div>
    </div>
  );
}

// ─── Smart Router ─────────────────────────────────────────────────────────────

function IndexPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Show Landing page if not logged in, Dashboard if logged in
  return user ? <Dashboard /> : <LandingPage />;
}
