"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Card, Select, Toast } from "@/components/ui";
import { authApi } from "@/lib/api";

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

const LEVELS = ["100", "200", "300", "400", "500", "Graduate", "Masters", "PhD"];

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ title: string; sub: string } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    university: "",
    department: "",
    level: "",
  });

  const canProceed = () => {
    if (step === 1) return formData.name && formData.email && formData.password && formData.password.length >= 6;
    if (step === 2) return formData.university && formData.department && formData.level;
    return false;
  };

  const handleSubmit = async () => {
    if (!canProceed()) {
      setError("Please fill in all required fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await authApi.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      const token = localStorage.getItem("token");
      if (formData.university || formData.department || formData.level) {
        await authApi.updateProfile(token!, {
          university: formData.university,
          department: formData.department,
          level: formData.level,
        });
      }

      setToast({ title: "Account created!", sub: "Welcome to ProjectGenie" });
      setTimeout(() => router.push("/dashboard"), 1000);
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleRegister = () => {
    window.location.href = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}/api/auth/google`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #F0F5FF 0%, #fff 60%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "100%", maxWidth: 420, padding: 24 }}>
        {/* Logo */}
        <div
          className="flex items-center gap-2"
          style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800, color: "var(--blue)", marginBottom: 32, justifyContent: "center", cursor: "pointer" }}
          onClick={() => router.push("/")}
        >
          <svg width="32" height="32" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#1A6EFC" />
            <path d="M7 14L11 18L21 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="21" cy="8" r="3" fill="#FF6B35" />
          </svg>
          ProjectGenie
        </div>

        <Card style={{ padding: 32 }}>
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <h1 style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
              Create Your Account
            </h1>
            <p style={{ fontSize: 14, color: "var(--gray-500)" }}>
              Start generating your project — free
            </p>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center gap-2" style={{ marginBottom: 24 }}>
            {[1, 2].map((s) => (
              <div
                key={s}
                onClick={() => setStep(s)}
                className="flex items-center justify-center"
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  background: step >= s ? "var(--blue)" : "var(--gray-200)",
                  cursor: "pointer",
                  transition: "all .2s",
                }}
              />
            ))}
          </div>

          {step === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Input
                label="Full Name *"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />

              <Input
                label="Email Address *"
                type="email"
                placeholder="you@university.edu.ng"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />

              <Input
                label="Password *"
                type="password"
                placeholder="Create a strong password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />

              {formData.password && formData.password.length < 6 && (
                <div style={{ fontSize: 12, color: "#DC2626" }}>Password must be at least 6 characters</div>
              )}

              {error && (
                <div style={{ padding: 12, background: "#FEE2E2", borderRadius: 10, color: "#DC2626", fontSize: 14 }}>
                  {error}
                </div>
              )}

              <Button variant="primary" onClick={() => setStep(2)} disabled={!canProceed()}>
                Continue
              </Button>

              <div className="flex items-center gap-4" style={{ margin: "8px 0" }}>
                <div style={{ flex: 1, height: 1, background: "var(--gray-200)" }} />
                <span style={{ fontSize: 13, color: "var(--gray-500)" }}>or</span>
                <div style={{ flex: 1, height: 1, background: "var(--gray-200)" }} />
              </div>

              <Button variant="outline" className="w-full" onClick={handleGoogleRegister} style={{ padding: 14 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginRight: 8 }}>
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.38-1.36-.38-2.09s.16-1.43.38-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </Button>
            </div>
          )}

          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <p style={{ fontSize: 14, color: "var(--gray-600)", textAlign: "center", marginBottom: 8 }}>
                Add your university details (optional — you can do this later)
              </p>

              <Select
                label="University"
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                options={NIGERIAN_UNIVERSITIES}
                placeholder="Select university"
              />

              <Select
                label="Department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                options={[
                  "Accounting", "Agricultural Science", "Banking & Finance", "Biochemistry", "Biology",
                  "Business Administration", "Chemistry", "Computer Science", "Economics", "Education",
                  "Electrical Engineering", "English", "Geology", "History", "Industrial Chemistry",
                  "Law", "Marketing", "Mass Communication", "Mathematics", "Mechanical Engineering",
                  "Medicine", "Microbiology", "Nursing", "Physics", "Political Science",
                  "Psychology", "Public Administration", "Sociology", "Statistics", "Other",
                ]}
                placeholder="Select department"
              />

              <Select
                label="Level"
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                options={LEVELS}
                placeholder="Select level"
              />

              {error && (
                <div style={{ padding: 12, background: "#FEE2E2", borderRadius: 10, color: "#DC2626", fontSize: 14 }}>
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <Button variant="ghost" onClick={() => setStep(1)}>
                  ← Back
                </Button>
                <Button variant="primary" onClick={handleSubmit} loading={loading} style={{ flex: 1 }}>
                  Create Account
                </Button>
              </div>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--gray-500)" }}>
            Already have an account?{" "}
            <a href="/login" style={{ color: "var(--blue)", fontWeight: 600 }}>Login here</a>
          </div>
        </Card>
      </div>

      <Toast
        show={!!toast}
        title={toast?.title || ""}
        subtitle={toast?.sub}
        icon="✅"
        onClose={() => setToast(null)}
      />
    </div>
  );
}