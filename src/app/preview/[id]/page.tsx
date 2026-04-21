"use client";
import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Badge, ProgressBar, Toast } from "@/components/ui";
import { projectsApi, aiApi } from "@/lib/api";

interface Chapter {
  id: string;
  title: string;
  status: string;
  progress: number;
  order: number;
  sections: Section[];
}

interface Section {
  id: string;
  title: string;
  content: string;
  status: string;
  wordCount: number;
}

interface Project {
  id: string;
  title: string;
  type: string;
  university: string;
  department: string;
  level: string;
  referencingStyle: string;
  progress: number;
  chapters: Chapter[];
}

export default function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [streamedContent, setStreamedContent] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<{ title: string; sub: string; variant?: string } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login?redirect=/preview/" + resolvedParams.id);
      return;
    }

    loadProject(token, resolvedParams.id);
  }, [resolvedParams.id]);

  const loadProject = async (token: string, id: string) => {
    try {
      const data = await projectsApi.get(token, id);
      setProject(data);
    } catch (err) {
      console.error("Failed to load project:", err);
    } finally {
      setLoading(false);
    }
  };

  const generatePreview = async (chapterIndex: number) => {
    if (!project) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    const chapter = project.chapters[chapterIndex];
    if (!chapter || !chapter.sections[0]) return;

    setSelectedChapter(chapterIndex);
    setStreamedContent("");
    setGenerating(true);
    setProgress(0);

    const section = chapter.sections[0];

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/ai/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId: project.id,
          sectionId: section.id,
          prompt: `Generate ${chapter.title} for a ${project.type} on the topic "${project.title}". University: ${project.university}, Department: ${project.department}, Level: ${project.level}. Writing style: ${project.referencingStyle}.`,
        }),
      });

      if (!response.ok) throw new Error("Generation failed");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        setGenerating(false);
        return;
      }

      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                fullContent += data.content;
                setStreamedContent(fullContent);
                setProgress(Math.min(100, fullContent.length / 20));
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }

      setGenerating(false);
      setProgress(100);
      setToast({ title: "Preview generated!", sub: "You can now edit in the full editor" });
    } catch (err: any) {
      setGenerating(false);
      setToast({ title: "Generation failed", sub: err.message || "Please try again", variant: "error" });
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="animate" style={{ fontSize: 16, color: "var(--gray-500)" }}>Loading preview...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>😕</div>
          <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>Project not found</div>
          <Button variant="primary" onClick={() => router.push("/dashboard")}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "var(--gray-50)" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid var(--gray-200)", padding: "16px 24px" }}>
        <div className="container flex items-center justify-between">
          <div
            className="flex items-center gap-2"
            style={{ fontFamily: "var(--font-head)", fontSize: 20, fontWeight: 800, color: "var(--blue)", cursor: "pointer" }}
            onClick={() => router.push("/dashboard")}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="#1A6EFC" />
              <path d="M7 14L11 18L21 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="21" cy="8" r="3" fill="#FF6B35" />
            </svg>
            ProjectGenie
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="blue">{project.type}</Badge>
            <Badge variant="green">{project.progress}% Complete</Badge>
          </div>
        </div>
      </header>

      <main className="container" style={{ padding: "32px 24px 80px", maxWidth: 900 }}>
        {/* Project Info */}
        <Card style={{ padding: 24, marginBottom: 24 }}>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
            {project.title}
          </h1>
          <div className="flex items-center gap-4" style={{ fontSize: 14, color: "var(--gray-500)" }}>
            <span>{project.university}</span>
            <span>•</span>
            <span>{project.department}</span>
            <span>•</span>
            <span>Level {project.level}</span>
            <span>•</span>
            <span>{project.referencingStyle.toUpperCase()}</span>
          </div>
        </Card>

        {/* Preview Area */}
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 24 }}>
          {/* Chapter Selection */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--gray-900)", marginBottom: 12 }}>
              Chapters
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {project.chapters?.map((chapter, idx) => (
                <Card
                  key={chapter.id}
                  style={{
                    padding: 16,
                    cursor: generating ? "not-allowed" : "pointer",
                    border: selectedChapter === idx ? "2px solid var(--blue)" : "1px solid var(--gray-200)",
                    background: selectedChapter === idx ? "var(--blue-light)" : "#fff",
                  }}
                  onClick={() => !generating && generatePreview(idx)}
                >
                  <div className="flex items-center justify-between">
                    <div style={{ fontSize: 13, fontWeight: 600, color: selectedChapter === idx ? "var(--blue)" : "var(--gray-800)" }}>
                      {chapter.title || `Chapter ${idx + 1}`}
                    </div>
                    {chapter.status === "completed" ? (
                      <Badge variant="green">✓</Badge>
                    ) : generating && selectedChapter === idx ? (
                      <div className="animate" style={{ fontSize: 12 }}>⏳</div>
                    ) : (
                      <Button variant="ghost" size="sm">Generate</Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Preview Content */}
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--gray-900)", marginBottom: 12 }}>
              {selectedChapter !== null ? project.chapters[selectedChapter]?.title : "Preview"} 
              {generating && " — Generating..."}
            </div>
            <Card style={{ minHeight: 400, padding: generating ? 24 : 32 }}>
              {!streamedContent && !generating ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "var(--gray-500)" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "var(--gray-700)", marginBottom: 8 }}>
                    No preview yet
                  </div>
                  <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 24 }}>
                    Click "Generate" on a chapter to see a preview.
                  </div>
                  <Button variant="primary" onClick={() => generatePreview(0)} disabled={generating}>
                    Generate First Chapter
                  </Button>
                </div>
              ) : (
                <div>
                  {generating && (
                    <div style={{ marginBottom: 16 }}>
                      <ProgressBar value={progress / 100} />
                      <div style={{ fontSize: 12, color: "var(--gray-500)", marginTop: 8 }}>
                        {generating ? "AI is generating content..." : "Complete"}
                      </div>
                    </div>
                  )}
                  <div
                    style={{
                      fontSize: 15,
                      lineHeight: 1.8,
                      color: "var(--gray-800)",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {streamedContent || (generating && <span className="animate">Typing...</span>)}
                  </div>
                </div>
              )}
            </Card>

            {streamedContent && !generating && (
              <div className="flex gap-3" style={{ marginTop: 16 }}>
                <Button variant="primary" onClick={() => router.push(`/editor/${project.id}`)}>
                  Open in Editor →
                </Button>
                <Button variant="outline" onClick={() => {
                  setStreamedContent("");
                  setSelectedChapter(null);
                }}>
                  Clear Preview
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div style={{ marginTop: 32, padding: 20, background: "var(--blue-light)", borderRadius: "var(--radius)" }}>
          <div className="flex items-start gap-3">
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--blue)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>ℹ️</div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--blue)", marginBottom: 4 }}>Free Preview</div>
              <div style={{ fontSize: 14, color: "var(--gray-700)" }}>
                This preview shows approximately 30% of the chapter. To unlock the full project and access all features:
              </div>
              <ul style={{ fontSize: 13, color: "var(--gray-600)", paddingLeft: 16, marginTop: 8, lineHeight: 1.8 }}>
                <li>Go to the full editor</li>
                <li>Use AI tools (rewrite, expand, humanize)</li>
                <li>Export to Word or PDF</li>
                <li>Add unlimited references</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <Toast
        show={!!toast}
        title={toast?.title || ""}
        subtitle={toast?.sub}
        icon={toast?.variant === "error" ? "⚠️" : "✅"}
        onClose={() => setToast(null)}
      />
    </div>
  );
}