"use client";
import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Card, Toast } from "@/components/ui";
import { authApi } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ title: string; sub: string } | null>(null);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const redirect = searchParams.get("redirect") || "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await authApi.login({
        email: formData.email,
        password: formData.password,
      });

      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      setToast({ title: "Welcome back!", sub: "Redirecting..." });
      setTimeout(() => router.push(redirect), 1000);
    } catch (err: any) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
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
              Welcome Back
            </h1>
            <p style={{ fontSize: 14, color: "var(--gray-500)" }}>
              Login to continue working on your projects
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Input
                label="Email Address"
                type="email"
                placeholder="you@university.edu.ng"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />

              <Input
                label="Password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />

              <div style={{ textAlign: "right" }}>
                <a href="#" style={{ fontSize: 13, color: "var(--blue)" }}>Forgot password?</a>
              </div>

              {error && (
                <div style={{ padding: 12, background: "#FEE2E2", borderRadius: 10, color: "#DC2626", fontSize: 14 }}>
                  {error}
                </div>
              )}

              <Button variant="primary" type="submit" loading={loading} className="w-full" style={{ padding: 14 }}>
                Login to My Dashboard
              </Button>

              <div className="flex items-center gap-4" style={{ margin: "8px 0" }}>
                <div style={{ flex: 1, height: 1, background: "var(--gray-200)" }} />
                <span style={{ fontSize: 13, color: "var(--gray-500)" }}>or</span>
                <div style={{ flex: 1, height: 1, background: "var(--gray-200)" }} />
              </div>

              <Button variant="outline" type="button" className="w-full" onClick={handleGoogleLogin} style={{ padding: 14 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" style={{ marginRight: 8 }}>
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.38-1.36-.38-2.09s.16-1.43.38-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </Button>
            </div>
          </form>

          <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--gray-500)" }}>
            Don't have an account?{" "}
            <a href="/register" style={{ color: "var(--blue)", fontWeight: 600 }}>Create free account</a>
          </div>
        </Card>
      </div>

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

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}