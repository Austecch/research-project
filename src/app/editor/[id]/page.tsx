"use client";
import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Badge, Input, Toast } from "@/components/ui";
import { projectsApi, chaptersApi, sectionsApi, aiApi, exportApi } from "@/lib/api";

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
  aiScore?: number;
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

const CHAPTER_TITLES: Record<string, string[]> = {
  thesis: ["Chapter One: Introduction", "Chapter Two: Literature Review", "Chapter Three: Research Methodology", "Chapter Four: Results and Discussion", "Chapter Five: Summary, Recommendations and Conclusion"],
  assignment: ["Introduction", "Main Body", "Conclusion"],
  proposal: ["Introduction/Background", "Statement of Problem", "Objectives of Study", "Significance of Study"],
  business_plan: ["Executive Summary", "Company Overview", "Market Analysis", "Financial Projections", "Implementation Plan"],
};

export default function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<Project | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [selectedSection, setSelectedSection] = useState<Section | null>(null);
  const [editorContent, setEditorContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [toast, setToast] = useState<{ title: string; sub: string; variant?: string } | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [aiTool, setAiTool] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login?redirect=/editor/" + resolvedParams.id);
      return;
    }

    loadProject(token, resolvedParams.id);
  }, [resolvedParams.id]);

  const loadProject = async (token: string, id: string) => {
    try {
      const data = await projectsApi.get(token, id);
      setProject(data);
      if (data.chapters?.length > 0) {
        setSelectedChapter(data.chapters[0]);
        if (data.chapters[0].sections?.length > 0) {
          setSelectedSection(data.chapters[0].sections[0]);
          setEditorContent(data.chapters[0].sections[0].content || "");
        }
      }
    } catch (err) {
      console.error("Failed to load project:", err);
      setToast({ title: "Failed to load project", sub: "Please try again", variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const saveSection = async () => {
    if (!selectedSection || !project) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    setSaving(true);
    try {
      await sectionsApi.update(token, selectedSection.id, { content: editorContent });
      setToast({ title: "Saved!", sub: "Your changes have been saved" });
    } catch (err) {
      setToast({ title: "Failed to save", sub: "Please try again", variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const generateContent = async () => {
    if (!selectedSection || !project || !aiPrompt.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    setGenerating(true);
    try {
      const result = await aiApi.generate(token, {
        projectId: project.id,
        sectionId: selectedSection.id,
        prompt: aiPrompt,
      });
      setEditorContent(result.content || "");
      setSelectedSection({ ...selectedSection, content: result.content, wordCount: result.wordCount });
      setToast({ title: "Generated!", sub: "AI content created successfully" });
      setAiTool(null);
      setAiPrompt("");
    } catch (err: any) {
      setToast({ title: "Generation failed", sub: err.message || "Please try again", variant: "error" });
    } finally {
      setGenerating(false);
    }
  };

  const humanizeContent = async () => {
    if (!selectedSection || !project) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    setGenerating(true);
    try {
      const result = await aiApi.humanize(token, { content: editorContent });
      setEditorContent(result.content);
      setToast({ title: "Humanized!", sub: "Content has been rephrased" });
    } catch (err: any) {
      setToast({ title: "Failed", sub: err.message || "Please try again", variant: "error" });
    } finally {
      setGenerating(false);
    }
  };

  const getQualityScore = async () => {
    if (!selectedSection || !project || !editorContent.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) return;

    setGenerating(true);
    try {
      const result = await aiApi.qualityScore(token, { content: editorContent });
      setSelectedSection({ ...selectedSection, aiScore: result.score });
      setToast({ title: `Quality Score: ${result.score}/100`, sub: result.feedback });
    } catch (err: any) {
      setToast({ title: "Failed", sub: err.message || "Please try again", variant: "error" });
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="animate" style={{ fontSize: 16, color: "var(--gray-500)" }}>Loading project...</div>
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
    <div style={{ display: "flex", height: "100vh", background: "var(--gray-50)" }}>
      {/* Sidebar - Chapters */}
      <aside style={{ width: 280, background: "#fff", borderRight: "1px solid var(--gray-200)", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: 16, borderBottom: "1px solid var(--gray-200)" }}>
          <div
            className="flex items-center gap-2"
            style={{ fontFamily: "var(--font-head)", fontSize: 16, fontWeight: 700, color: "var(--blue)", marginBottom: 8, cursor: "pointer" }}
            onClick={() => router.push("/dashboard")}
          >
            ← Back to Dashboard
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-900)", lineHeight: 1.4 }}>{project.title}</div>
          <div className="flex items-center gap-2" style={{ marginTop: 8 }}>
            <Badge variant="blue">{project.type}</Badge>
            <Badge variant="green">{project.progress}%</Badge>
          </div>
        </div>

        {/* Chapters */}
        <div style={{ flex: 1, overflow: "auto", padding: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-500)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
            Chapters
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {project.chapters?.map((chapter, idx) => (
              <div
                key={chapter.id}
                onClick={() => {
                  setSelectedChapter(chapter);
                  if (chapter.sections?.length > 0) {
                    setSelectedSection(chapter.sections[0]);
                    setEditorContent(chapter.sections[0].content || "");
                  }
                }}
                style={{
                  padding: "12px 16px",
                  borderRadius: 10,
                  background: selectedChapter?.id === chapter.id ? "var(--blue-light)" : "transparent",
                  cursor: "pointer",
                  transition: "all .2s",
                }}
              >
                <div className="flex items-center justify-between">
                  <div style={{ fontSize: 13, fontWeight: 600, color: selectedChapter?.id === chapter.id ? "var(--blue)" : "var(--gray-800)" }}>
                    {chapter.title || `Chapter ${idx + 1}`}
                  </div>
                  {chapter.status === "completed" ? (
                    <Badge variant="green">Done</Badge>
                  ) : chapter.progress > 0 ? (
                    <Badge variant="orange">{chapter.progress}%</Badge>
                  ) : null}
                </div>
                {/* Sections */}
                {selectedChapter?.id === chapter.id && chapter.sections?.length > 0 && (
                  <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 2 }}>
                    {chapter.sections.map((section, sIdx) => (
                      <div
                        key={section.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSection(section);
                          setEditorContent(section.content || "");
                        }}
                        style={{
                          padding: "8px 12px",
                          borderRadius: 8,
                          background: selectedSection?.id === section.id ? "#fff" : "var(--gray-50)",
                          cursor: "pointer",
                          fontSize: 12,
                          color: selectedSection?.id === section.id ? "var(--blue)" : "var(--gray-600)",
                        }}
                      >
                        {section.title || `Section ${sIdx + 1}`}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Editor */}
      <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Editor Toolbar */}
        <div style={{ padding: "12px 24px", background: "#fff", borderBottom: "1px solid var(--gray-200)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div className="flex items-center gap-4">
            <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-900)" }}>
              {selectedSection?.title || "Select a section"}
            </div>
            {selectedSection?.wordCount && (
              <div style={{ fontSize: 13, color: "var(--gray-500)" }}>
                {selectedSection.wordCount} words
              </div>
            )}
            {selectedSection?.aiScore !== undefined && (
              <Badge variant={selectedSection.aiScore >= 70 ? "green" : selectedSection.aiScore >= 50 ? "orange" : "blue"}>
                Score: {selectedSection.aiScore}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowSidebar(!showSidebar)}>
              {showSidebar ? "Hide AI" : "Show AI"}
            </Button>
            <Button variant="outline" size="sm" onClick={saveSection} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
            <Button variant="primary" size="sm" onClick={() => router.push(`/preview/${project.id}`)}>
              Preview
            </Button>
            <Button variant="primary" size="sm" onClick={async () => {
              const token = localStorage.getItem("token");
              if (token) {
                await exportApi.downloadDocx(token, project.id);
              }
            }}>
              Export Word
            </Button>
          </div>
        </div>

        {/* Editor Content */}
        <div style={{ flex: 1, overflow: "auto", padding: "24px 40px", background: "#fff" }}>
          <textarea
            value={editorContent}
            onChange={(e) => setEditorContent(e.target.value)}
            placeholder={generating ? "Generating..." : "Start writing or use AI tools on the right..."}
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              outline: "none",
              resize: "none",
              fontSize: 16,
              lineHeight: 1.8,
              color: "var(--gray-800)",
              fontFamily: "var(--font-body)",
            }}
          />
        </div>
      </main>

      {/* AI Sidebar */}
      {showSidebar && (
        <aside style={{ width: 320, background: "#fff", borderLeft: "1px solid var(--gray-200)", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: 16, borderBottom: "1px solid var(--gray-200)" }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--gray-900)" }}>AI Tools</div>
          </div>

          <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
            {/* Quick Actions */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-500)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
                Quick Actions
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { label: "Rewrite", icon: "🔄" },
                  { label: "Expand", icon: "📝" },
                  { label: "Simplify", icon: "📖" },
                  { label: "Humanize", icon: "✏️" },
                ].map((action) => (
                  <button
                    key={action.label}
                    onClick={() => {
                      if (action.label === "Humanize") {
                        humanizeContent();
                      } else {
                        setAiTool(action.label.toLowerCase());
                      }
                    }}
                    disabled={generating}
                    style={{
                      padding: "12px 8px",
                      borderRadius: 10,
                      border: "1px solid var(--gray-200)",
                      background: "#fff",
                      cursor: generating ? "not-allowed" : "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "var(--gray-700)",
                      transition: "all .2s",
                    }}
                  >
                    <div style={{ fontSize: 18, marginBottom: 4 }}>{action.icon}</div>
                    {action.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality Score */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-500)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
                Quality Check
              </div>
              <Button variant="outline" className="w-full" onClick={getQualityScore} disabled={generating || !editorContent.trim()}>
                {generating ? "Analyzing..." : "Check Writing Quality"}
              </Button>
            </div>

            {/* Custom Prompt */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--gray-500)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 12 }}>
                Custom Generation
              </div>
              <textarea
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Describe what you want AI to write..."
                style={{
                  width: "100%",
                  height: 100,
                  padding: 12,
                  borderRadius: 10,
                  border: "1px solid var(--gray-200)",
                  fontSize: 13,
                  fontFamily: "var(--font-body)",
                  resize: "none",
                  marginBottom: 8,
                }}
              />
              <Button variant="primary" className="w-full" onClick={generateContent} loading={generating} disabled={!aiPrompt.trim() || !selectedSection}>
                Generate Content
              </Button>
            </div>
          </div>
        </aside>
      )}

      <Toast
        show={!!toast}
        title={toast?.title || ""}
        subtitle={toast?.sub}
        icon={toast?.variant === "error" ? "⚠️" : "⚡"}
        onClose={() => setToast(null)}
      />
    </div>
  );
}