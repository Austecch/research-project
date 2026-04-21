"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Badge, ProgressBar } from "@/components/ui";
import { projectsApi, authApi } from "@/lib/api";

interface Project {
  id: string;
  title: string;
  type: string;
  status: string;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  university?: string;
  badges: { id: string; name: string; icon: string }[];
}

const projectTypeLabels: Record<string, string> = {
  thesis: "Thesis",
  assignment: "Assignment",
  proposal: "Research Proposal",
  business_plan: "Business Plan",
};

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "in_progress" | "completed">("all");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login?redirect=/dashboard");
      return;
    }

    loadData(token);
  }, []);

  const loadData = async (token: string) => {
    try {
      const [userData, projectsData] = await Promise.all([
        authApi.me(token),
        projectsApi.list(token),
      ]);
      setUser(userData);
      setProjects(projectsData);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (activeTab === "all") return true;
    if (activeTab === "in_progress") return p.progress < 100;
    if (activeTab === "completed") return p.progress === 100;
    return true;
  });

  const getLevelProgress = () => {
    if (!user) return 0;
    const xpInLevel = user.xp % 1000;
    return (xpInLevel / 1000) * 100;
  };

  const getLevelTitle = (level: number) => {
    const titles = ["Newbie", "Researcher", "Scholar", "Scholar", "Expert", "Master", "PhD"];
    return titles[Math.min(level, titles.length - 1)] || "Legend";
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="animate" style={{ fontSize: 16, color: "var(--gray-500)" }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--gray-50)" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid var(--gray-200)" }}>
        <div className="container flex items-center justify-between h-[68px]">
          <div
            className="flex items-center gap-2"
            style={{ fontFamily: "var(--font-head)", fontSize: 20, fontWeight: 800, color: "var(--blue)", cursor: "pointer" }}
            onClick={() => router.push("/")}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="#1A6EFC" />
              <path d="M7 14L11 18L21 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="21" cy="8" r="3" fill="#FF6B35" />
            </svg>
            ProjectGenie
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => router.push("/create")}>
              + New Project
            </Button>
            <div
              onClick={() => router.push("/profile")}
              style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--blue)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
            >
              {user?.name?.charAt(0) || "U"}
            </div>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: "32px 24px 80px" }}>
        {/* Welcome & Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 32 }}>
          {/* Welcome */}
          <div>
            <h1 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
              Welcome back, {user?.name?.split(" ")[0] || "Researcher"} 👋
            </h1>
            <p style={{ fontSize: 15, color: "var(--gray-500)" }}>
              {user?.university ? `${user.university} • ` : ""}
              {user?.level ? getLevelTitle(user.level) : "Newbie"} Level
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-3" style={{ alignSelf: "center" }}>
            <Button variant="primary" onClick={() => router.push("/create")}>
              + Create Project
            </Button>
            <Button variant="outline" onClick={() => router.push("/upload")}>
              Upload Guidelines
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 32 }}>
          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 4 }}>Total Projects</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 800, color: "var(--gray-900)" }}>
              {projects.length}
            </div>
            <div style={{ fontSize: 12, color: "var(--green)", marginTop: 4 }}>
              {projects.filter((p) => p.progress === 100).length} completed
            </div>
          </Card>

          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 4 }}>Your XP</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 800, color: "var(--blue)" }}>
              {user?.xp || 0}
            </div>
            <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 4 }}>
              Level {user?.level || 1}
            </div>
          </Card>

          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 4 }}>Words Written</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 800, color: "var(--orange)" }}>
              0
            </div>
            <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 4 }}>
              This month
            </div>
          </Card>

          <Card style={{ padding: 20 }}>
            <div style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 4 }}>Badges Earned</div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 800, color: "var(--purple)" }}>
              {user?.badges?.length || 0}
            </div>
            <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 4 }}>
              View all →
            </div>
          </Card>
        </div>

        {/* Projects Section */}
        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: 20 }}>
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 20, fontWeight: 700, color: "var(--gray-900)" }}>
              Your Projects
            </h2>
            <div className="flex gap-1" style={{ background: "var(--gray-100)", padding: 4, borderRadius: 10 }}>
              {(["all", "in_progress", "completed"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 500,
                    border: "none",
                    background: activeTab === tab ? "#fff" : "transparent",
                    color: activeTab === tab ? "var(--gray-900)" : "var(--gray-500)",
                    cursor: "pointer",
                    transition: "all .2s",
                    boxShadow: activeTab === tab ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                  }}
                >
                  {tab === "all" ? "All" : tab === "in_progress" ? "In Progress" : "Completed"}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <Card style={{ padding: 48, textAlign: "center" }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "var(--gray-900)", marginBottom: 8 }}>
                No projects yet
              </div>
              <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 24 }}>
                Start your first project and watch it come to life.
              </div>
              <Button variant="primary" onClick={() => router.push("/create")}>
                Create Your First Project
              </Button>
            </Card>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {filteredProjects.map((project) => (
                <Card
                  key={project.id}
                  style={{ padding: 20, cursor: "pointer" }}
                  onClick={() => router.push(`/editor/${project.id}`)}
                >
                  <div className="flex items-center justify-between">
                    <div style={{ flex: 1 }}>
                      <div className="flex items-center gap-3" style={{ marginBottom: 8 }}>
                        <Badge variant={project.progress === 100 ? "green" : "blue"}>
                          {projectTypeLabels[project.type] || project.type}
                        </Badge>
                        {project.progress === 100 && (
                          <Badge variant="green">Completed</Badge>
                        )}
                      </div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: "var(--gray-900)", marginBottom: 4 }}>
                        {project.title}
                      </div>
                      <div style={{ fontSize: 13, color: "var(--gray-500)" }}>
                        Updated {new Date(project.updatedAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
                      </div>
                    </div>
                    <div style={{ width: 120, textAlign: "right" }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-900)", marginBottom: 8 }}>
                        {project.progress}%
                      </div>
                      <ProgressBar value={project.progress / 100} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}