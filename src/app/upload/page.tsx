"use client";
import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Badge, Input, Toast } from "@/components/ui";
import { uploadApi, aiApi, projectsApi } from "@/lib/api";

interface Project {
  id: string;
  title: string;
  type: string;
}

export default function UploadPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedRules, setExtractedRules] = useState<string[]>([]);
  const [selectedRules, setSelectedRules] = useState<string[]>([]);
  const [uploadingToProject, setUploadingToProject] = useState<string>("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [toast, setToast] = useState<{ title: string; sub: string; variant?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        setToast({ title: "File too large", sub: "Maximum file size is 10MB", variant: "error" });
        return;
      }
      setFile(selected);
      extractGuidelines(selected);
    }
  };

  const extractGuidelines = async (file: File) => {
    setExtracting(true);
    try {
      const text = await file.text();
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login?redirect=/upload");
        return;
      }

      const result = await aiApi.extractGuidelines(token, { text });
      setExtractedRules(result.rules || []);
    } catch (err: any) {
      console.error("Failed to extract:", err);
    } finally {
      setExtracting(false);
    }
  };

  const toggleRule = (rule: string) => {
    setSelectedRules((prev) =>
      prev.includes(rule) ? prev.filter((r) => r !== rule) : [...prev, rule]
    );
  };

  const handleSave = async () => {
    if (!uploadingToProject || selectedRules.length === 0) {
      setToast({ title: "Missing info", sub: "Select a project and at least one rule", variant: "error" });
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) return;

    setLoading(true);
    try {
      await uploadApi.updateProjectGuidelines(token, uploadingToProject, {
        rules: selectedRules,
        fileUrl: file ? URL.createObjectURL(file) : undefined,
      });

      setToast({ title: "Guidelines saved!", sub: "Your project now follows these rules" });

      setTimeout(() => router.push(`/editor/${uploadingToProject}`), 1500);
    } catch (err: any) {
      setToast({ title: "Failed", sub: err.message || "Please try again", variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login?redirect=/upload");
      return;
    }

    try {
      const data = await projectsApi.list(token);
      setProjects(data);
    } catch (err) {
      console.error("Failed to load projects:", err);
    }
  };

  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login?redirect=/upload");
    } else {
      loadProjects();
    }
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "var(--gray-50)" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid var(--gray-200)", padding: "16px 24px" }}>
        <div className="container flex items-center justify-between">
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
          <Button variant="ghost" onClick={() => router.push("/dashboard")}>
            Dashboard
          </Button>
        </div>
      </header>

      <main className="container" style={{ padding: "40px 24px 80px", maxWidth: 680 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h1 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
            Upload Supervisor Guidelines
          </h1>
          <p style={{ fontSize: 15, color: "var(--gray-500)" }}>
            Upload your supervisor's PDF or DOCX file. We'll extract the formatting rules and apply them to your project.
          </p>
        </div>

        {/* Upload Area */}
        <Card style={{ padding: 32, textAlign: "center", marginBottom: 24 }}>
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              border: "2px dashed var(--gray-300)",
              borderRadius: "var(--radius-lg)",
              padding: "48px 24px",
              cursor: "pointer",
              transition: "all .2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--blue)";
              e.currentTarget.style.background = "var(--blue-light)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--gray-300)";
              e.currentTarget.style.background = "transparent";
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📄</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "var(--gray-900)", marginBottom: 8 }}>
              {file ? file.name : "Click to upload file"}
            </div>
            <div style={{ fontSize: 14, color: "var(--gray-500)" }}>
              PDF, DOCX, DOC up to 10MB
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc"
            onChange={handleFileSelect}
            style={{ display: "none" }}
          />
        </Card>

        {/* Extracted Rules */}
        {extractedRules.length > 0 && (
          <Card style={{ padding: 24, marginBottom: 24 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "var(--gray-900)", marginBottom: 16 }}>
              Extracted Guidelines
            </div>
            <p style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 16 }}>
              Review the extracted rules and select which ones to apply to your project:
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {extractedRules.map((rule, idx) => (
                <label
                  key={idx}
                  className="flex items-center gap-3"
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: selectedRules.includes(rule) ? "var(--blue-light)" : "var(--gray-50)",
                    cursor: "pointer",
                    transition: "all .2s",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedRules.includes(rule)}
                    onChange={() => toggleRule(rule)}
                    style={{ width: 18, height: 18, accentColor: "var(--blue)" }}
                  />
                  <span style={{ fontSize: 14, color: selectedRules.includes(rule) ? "var(--blue)" : "var(--gray-700)" }}>
                    {rule}
                  </span>
                </label>
              ))}
            </div>
          </Card>
        )}

        {/* Select Project */}
        <Card style={{ padding: 24, marginBottom: 24 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "var(--gray-900)", marginBottom: 16 }}>
            Apply to Project
          </div>
          <p style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 16 }}>
            Choose which project to apply these guidelines to:
          </p>

          {projects.length === 0 ? (
            <div style={{ padding: 24, textAlign: "center" }}>
              <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 16 }}>No projects yet</div>
              <Button variant="primary" onClick={() => router.push("/create")}>
                Create a Project
              </Button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {projects.map((project) => (
                <label
                  key={project.id}
                  className="flex items-center gap-3"
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: uploadingToProject === project.id ? "var(--blue-light)" : "var(--gray-50)",
                    cursor: "pointer",
                    border: "2px solid transparent",
                    transition: "all .2s",
                  }}
                >
                  <input
                    type="radio"
                    name="project"
                    checked={uploadingToProject === project.id}
                    onChange={() => setUploadingToProject(project.id)}
                    style={{ width: 18, height: 18, accentColor: "var(--blue)" }}
                  />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-900)" }}>{project.title}</div>
                    <div style={{ fontSize: 12, color: "var(--gray-500)" }}>{project.type}</div>
                  </div>
                </label>
              ))}
            </div>
          )}
        </Card>

        {/* Save Button */}
        <Button
          variant="primary"
          className="w-full"
          onClick={handleSave}
          loading={loading}
          disabled={selectedRules.length === 0 || !uploadingToProject}
          style={{ padding: 16 }}
        >
          Apply Guidelines to Project
        </Button>

        {/* Help Text */}
        <div style={{ marginTop: 24, padding: 16, background: "var(--gray-100)", borderRadius: "var(--radius)" }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-700)", marginBottom: 8 }}>
            How it works
          </div>
          <ul style={{ fontSize: 13, color: "var(--gray-600)", paddingLeft: 16, lineHeight: 1.8 }}>
            <li>Upload your supervisor's guidelines document (PDF or Word)</li>
            <li>AI extracts formatting rules, page limits, structure requirements</li>
            <li>Review and select which rules to apply</li>
            <li>All future AI generations will follow these guidelines</li>
          </ul>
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