"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Select, Card, ProgressBar, Badge, Toast } from "@/components/ui";
import { projectsApi } from "@/lib/api";

const PROJECT_TYPES = [
  { value: "thesis", label: "Thesis / Final Year Project", chapters: 5, description: "Full 5-chapter academic project" },
  { value: "assignment", label: "Assignment", chapters: 3, description: "Structured assignment with intro, body, conclusion" },
  { value: "proposal", label: "Research Proposal", chapters: 4, description: "Research proposal with problem statement" },
  { value: "business_plan", label: "Business Plan", chapters: 5, description: "Executive summary, market analysis, financials" },
];

const NIGERIAN_UNIVERSITIES = [
  "University of Lagos (UNILAG)",
  "Obafemi Awolowo University (OAU)",
  "University of Ibadan (UI)",
  "University of Benin (UNIBEN)",
  "University of Ilorin (UNILORIN)",
  "University of Nigeria, Nsukka (UNN)",
  "Ahmadu Bello University (ABU)",
  "Delta State University (DELSU)",
  "Nigerian Open University (NOUN)",
  "Ladoke Akintola University of Technology (LAUTECH)",
  "Federal University of Technology, Owerri (FUTO)",
  "Covenant University",
  "Babcock University",
  "Other",
];

const DEPARTMENTS = [
  "Accounting", "Agricultural Science", "Banking & Finance", "Biochemistry", "Biology",
  "Business Administration", "Chemistry", "Computer Science", "Economics", "Education",
  "Electrical Engineering", "English", "Geology", "History", "Industrial Chemistry",
  "Law", "Marketing", "Mass Communication", "Mathematics", "Mechanical Engineering",
  "Medicine", "Microbiology", "Nursing", "Physics", "Political Science",
  "Psychology", "Public Administration", "Sociology", "Statistics", "Other",
];

const REFERENCING_STYLES = [
  { value: "apa", label: "APA 7th Edition" },
  { value: "mla", label: "MLA 9th Edition" },
  { value: "harvard", label: "Harvard" },
  { value: "chicago", label: "Chicago" },
];

const LEVELS = ["100", "200", "300", "400", "500", "Graduate", "Masters", "PhD"];

export default function CreateProjectPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ title: string; sub: string } | null>(null);

  const [formData, setFormData] = useState({
    type: "",
    title: "",
    university: "",
    department: "",
    level: "",
    referencingStyle: "apa",
    topicDescription: "",
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const canProceed = () => {
    if (step === 1) return formData.type;
    if (step === 2) return formData.title && formData.university && formData.department && formData.level;
    if (step === 3) return true;
    return false;
  };

  const handleSubmit = async () => {
    if (!formData.type || !formData.title || !formData.university || !formData.department || !formData.level) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login?redirect=/create");
        return;
      }

      const project = await projectsApi.create(token, {
        title: formData.title,
        type: formData.type,
        university: formData.university,
        department: formData.department,
        level: formData.level,
        referencingStyle: formData.referencingStyle,
      });

      setToast({ title: "Project Created!", sub: "Redirecting to editor..." });
      setTimeout(() => router.push(`/editor/${project.id}`), 1500);
    } catch (err: any) {
      setError(err.message || "Failed to create project");
    } finally {
      setLoading(false);
    }
  };

  const selectedType = PROJECT_TYPES.find((t) => t.value === formData.type);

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
          <div style={{ fontSize: 14, color: "var(--gray-500)" }}>
            Step {step} of 3
          </div>
        </div>
      </header>

      {/* Progress */}
      <div style={{ background: "#fff", padding: "0 24px 24px", borderBottom: "1px solid var(--gray-200)" }}>
        <div className="container">
          <ProgressBar value={step / 3} />
        </div>
      </div>

      {/* Main Content */}
      <main className="container" style={{ padding: "40px 24px 80px", maxWidth: 680 }}>
        {step === 1 && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h1 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
                What are you working on?
              </h1>
              <p style={{ fontSize: 15, color: "var(--gray-500)" }}>
                Choose your project type. You can change this later.
              </p>
            </div>

            <div style={{ display: "grid", gap: 16 }}>
              {PROJECT_TYPES.map((type) => (
                <div
                  key={type.value}
                  onClick={() => updateField("type", type.value)}
                  style={{
                    background: "#fff",
                    border: `2px solid ${formData.type === type.value ? "var(--blue)" : "var(--gray-200)"}`,
                    borderRadius: "var(--radius-lg)",
                    padding: "24px",
                    cursor: "pointer",
                    transition: "all .2s",
                    ...(formData.type === type.value ? { boxShadow: "0 0 0 4px rgba(26,110,252,0.15)" } : {}),
                  }}
                  onMouseEnter={(e) => {
                    if (formData.type !== type.value) {
                      e.currentTarget.style.borderColor = "var(--blue)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (formData.type !== type.value) {
                      e.currentTarget.style.borderColor = "var(--gray-200)";
                    }
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--gray-900)", marginBottom: 4 }}>
                        {type.label}
                      </div>
                      <div style={{ fontSize: 13, color: "var(--gray-500)" }}>
                        {type.description} • {type.chapters} chapters
                      </div>
                    </div>
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        border: `2px solid ${formData.type === type.value ? "var(--blue)" : "var(--gray-300)"}`,
                        background: formData.type === type.value ? "var(--blue)" : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {formData.type === type.value && (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3">
                          <path d="M5 12l5 5L20 7" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h1 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
                Tell us about your project
              </h1>
              <p style={{ fontSize: 15, color: "var(--gray-500)" }}>
                Add your topic and university details.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Input
                label="Project Topic *"
                placeholder="e.g., The Impact of Social Media on Academic Performance of University Students in Nigeria"
                value={formData.title}
                onChange={(e) => updateField("title", e.target.value)}
              />

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Select
                  label="University *"
                  value={formData.university}
                  onChange={(e) => updateField("university", e.target.value)}
                  options={NIGERIAN_UNIVERSITIES}
                  placeholder="Select university"
                />
                <Select
                  label="Department *"
                  value={formData.department}
                  onChange={(e) => updateField("department", e.target.value)}
                  options={DEPARTMENTS}
                  placeholder="Select department"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Select
                  label="Level *"
                  value={formData.level}
                  onChange={(e) => updateField("level", e.target.value)}
                  options={LEVELS}
                  placeholder="Select level"
                />
                <Select
                  label="Referencing Style"
                  value={formData.referencingStyle}
                  onChange={(e) => updateField("referencingStyle", e.target.value)}
                  options={REFERENCING_STYLES}
                />
              </div>

              <Input
                label="Topic Description (Optional)"
                placeholder="Add any specific details, requirements, or notes about your project..."
                value={formData.topicDescription}
                onChange={(e) => updateField("topicDescription", e.target.value)}
              />
            </div>
          </div>
        )}

        {step === 3 && selectedType && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <h1 style={{ fontFamily: "var(--font-head)", fontSize: 28, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
                Review your project
              </h1>
              <p style={{ fontSize: 15, color: "var(--gray-500)" }}>
                Make sure everything looks correct before we generate.
              </p>
            </div>

            <Card style={{ padding: 28 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div className="flex items-center justify-between">
                  <span style={{ fontSize: 14, color: "var(--gray-500)" }}>Project Type</span>
                  <Badge variant="blue">{selectedType.label}</Badge>
                </div>

                <div>
                  <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 4 }}>Topic</div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "var(--gray-900)" }}>{formData.title}</div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  <div>
                    <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 4 }}>University</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-900)" }}>{formData.university}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 4 }}>Department</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-900)" }}>{formData.department}</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
                  <div>
                    <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 4 }}>Level</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-900)" }}>{formData.level}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 4 }}>Referencing</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--gray-900)" }}>{formData.referencingStyle.toUpperCase()}</div>
                  </div>
                </div>
              </div>
            </Card>

            <div style={{ marginTop: 24, padding: 20, background: "var(--blue-light)", borderRadius: "var(--radius)" }}>
              <div className="flex items-start gap-3">
                <div style={{ width: 24, height: 24, borderRadius: "50%", background: "var(--blue)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0 }}>!</div>
                <div style={{ fontSize: 14, color: "var(--gray-700)" }}>
                  <strong>What happens next?</strong> We'll generate your project outline with {selectedType.chapters} chapters. You'll get a free preview of the first chapter before unlocking the full project.
                </div>
              </div>
            </div>

            {error && (
              <div style={{ marginTop: 16, padding: 12, background: "#FEE2E2", borderRadius: "var(--radius)", color: "#DC2626", fontSize: 14 }}>
                {error}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between" style={{ marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--gray-200)" }}>
          <Button
            variant="ghost"
            onClick={() => step > 1 ? setStep(step - 1) : router.push("/")}
          >
            ← Back
          </Button>
          <div className="flex gap-3">
            {step < 3 ? (
              <Button
                variant="primary"
                disabled={!canProceed()}
                onClick={() => setStep(step + 1)}
              >
                Continue →
              </Button>
            ) : (
              <Button
                variant="primary"
                loading={loading}
                onClick={handleSubmit}
              >
                Generate Project →
              </Button>
            )}
          </div>
        </div>
      </main>

      <Toast
        show={!!toast}
        title={toast?.title || ""}
        subtitle={toast?.sub}
        icon="⚡"
        onClose={() => setToast(null)}
      />
    </div>
  );
}