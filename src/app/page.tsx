"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Badge, Card } from "@/components/ui";
import { Modal, Toast } from "@/components/ui";

// ── NAVIGATION ──
function Nav() {
  const [showModal, setShowModal] = useState<"login" | "signup" | null>(null);

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--gray-200)",
        }}
      >
        <div className="container">
          <div className="flex items-center justify-between h-[68px]">
            {/* Logo */}
            <div
              className="flex items-center gap-2"
              style={{ fontFamily: "var(--font-head)", fontSize: 22, fontWeight: 800, color: "var(--blue)" }}
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="8" fill="#1A6EFC" />
                <path d="M7 14L11 18L21 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="21" cy="8" r="3" fill="#FF6B35" />
              </svg>
              ProjectGenie
              <span style={{ width: 8, height: 8, background: "var(--orange)", borderRadius: "50%", display: "inline-block" }} />
            </div>

            {/* Links */}
            <div className="hidden md:flex items-center gap-8">
              {["Features", "How It Works", "Pricing", "FAQ"].map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replace(" ", "-")}`}
                  style={{ fontSize: 14, fontWeight: 500, color: "var(--gray-600)", transition: "color .2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--blue)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--gray-600)")}
                >
                  {link}
                </a>
              ))}
            </div>

            {/* CTA */}
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setShowModal("login")}>Login</Button>
              <Button variant="primary" size="sm" onClick={() => setShowModal("signup")}>Get Started Free</Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Auth Modal */}
      <Modal isOpen={showModal !== null} onClose={() => setShowModal(null)}>
        {showModal === "signup" ? (
          <div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
              Create Your Account
            </div>
            <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 24 }}>
              Start generating your project — free. No credit card required.
            </div>
            <div className="flex flex-col gap-4">
              <input placeholder="Full Name" className="w-full px-4 py-3 rounded-[10px] border-[1.5px] border-[var(--gray-200)] text-[14px]" style={{ fontFamily: "var(--font-body)" }} />
              <input placeholder="Email Address" className="w-full px-4 py-3 rounded-[10px] border-[1.5px] border-[var(--gray-200)] text-[14px]" style={{ fontFamily: "var(--font-body)" }} />
              <input placeholder="Create Password" type="password" className="w-full px-4 py-3 rounded-[10px] border-[1.5px] border-[var(--gray-200)] text-[14px]" style={{ fontFamily: "var(--font-body)" }} />
              <Button variant="primary" className="w-full justify-center" style={{ padding: "14px" }}>Create Account & Unlock Project</Button>
              <button className="w-full flex items-center justify-center gap-2.5 py-3 border-[1.5px] border-[var(--gray-200)] rounded-[10px] bg-white text-[14px] font-semibold text-[var(--gray-700)]" style={{ fontFamily: "var(--font-body)" }}>
                <img src="https://www.google.com/favicon.ico" width="16" height="16" alt="Google" /> Continue with Google
              </button>
            </div>
            <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--gray-500)" }}>
              Already have an account?{" "}
              <a href="#" onClick={(e) => { e.preventDefault(); setShowModal("login"); }} style={{ color: "var(--blue)", fontWeight: 600 }}>Login here</a>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontFamily: "var(--font-head)", fontSize: 24, fontWeight: 800, color: "var(--gray-900)", marginBottom: 8 }}>
              Welcome Back
            </div>
            <div style={{ fontSize: 14, color: "var(--gray-500)", marginBottom: 24 }}>
              Login to continue working on your projects.
            </div>
            <div className="flex flex-col gap-4">
              <input placeholder="Email Address" className="w-full px-4 py-3 rounded-[10px] border-[1.5px] border-[var(--gray-200)] text-[14px]" style={{ fontFamily: "var(--font-body)" }} />
              <input placeholder="Password" type="password" className="w-full px-4 py-3 rounded-[10px] border-[1.5px] border-[var(--gray-200)] text-[14px]" style={{ fontFamily: "var(--font-body)" }} />
              <div style={{ textAlign: "right" }}><a href="#" style={{ fontSize: 13, color: "var(--blue)" }}>Forgot password?</a></div>
              <Button variant="primary" className="w-full justify-center" style={{ padding: "14px" }}>Login to My Dashboard</Button>
              <button className="w-full flex items-center justify-center gap-2.5 py-3 border-[1.5px] border-[var(--gray-200)] rounded-[10px] bg-white text-[14px] font-semibold text-[var(--gray-700)]" style={{ fontFamily: "var(--font-body)" }}>
                <img src="https://www.google.com/favicon.ico" width="16" height="16" alt="Google" /> Continue with Google
              </button>
            </div>
            <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "var(--gray-500)" }}>
              New here?{" "}
              <a href="#" onClick={(e) => { e.preventDefault(); setShowModal("signup"); }} style={{ color: "var(--blue)", fontWeight: 600 }}>Create free account</a>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

// ── HERO ──
function Hero() {
  const router = useRouter();
  const [toast, setToast] = useState<{ title: string; sub: string; icon: string } | null>(null);

  return (
    <>
      <section
        className="animate"
        style={{
          padding: "140px 0 80px",
          background: "linear-gradient(135deg, #F0F5FF 0%, #fff 60%)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Background decorations */}
        <div style={{ position: "absolute", top: -60, right: -80, width: 600, height: 600, background: "radial-gradient(circle, rgba(26,110,252,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -40, left: -60, width: 400, height: 400, background: "radial-gradient(circle, rgba(255,107,53,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div className="container">
          <div style={{ maxWidth: 700 }}>
            {/* Badge */}
            <div
              className="inline-flex items-center gap-2 mb-6 animate"
              style={{
                background: "var(--blue-light)",
                color: "var(--blue)",
                padding: "6px 14px",
                borderRadius: 100,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.5px",
                textTransform: "uppercase",
                border: "1px solid rgba(26,110,252,0.15)",
              }}
            >
              <span style={{ width: 6, height: 6, background: "var(--blue)", borderRadius: "50%", animation: "pulse 2s infinite" }} />
              AI-Powered for Nigerian Universities
            </div>

            {/* Heading */}
            <h1
              className="animate animate-delay-1"
              style={{
                fontFamily: "var(--font-head)",
                fontSize: "clamp(38px, 5vw, 60px)",
                fontWeight: 800,
                lineHeight: 1.1,
                color: "var(--gray-900)",
                marginBottom: 20,
              }}
            >
              Write Your{" "}
              <span style={{ color: "var(--blue)" }}>Thesis, Projects</span> &{" "}
              <em style={{ color: "var(--orange)", fontStyle: "normal" }}>Assignments</em> With AI Precision
            </h1>

            {/* Subtitle */}
            <p
              className="animate animate-delay-2"
              style={{ fontSize: 17, color: "var(--gray-500)", maxWidth: 540, lineHeight: 1.7, marginBottom: 36 }}
            >
              ProjectGenie guides you step-by-step through every chapter — structured to Nigerian university standards, powered by Claude AI from Anthropic.
            </p>

            {/* Actions */}
            <div className="animate animate-delay-2 flex items-center gap-4 flex-wrap">
              <Button
                variant="primary"
                size="lg"
                icon={
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                }
                onClick={() => window.location.href = "/create"}
              >
                Generate My Project Free
              </Button>
              <div className="flex items-center gap-2.5 cursor-pointer" style={{ color: "var(--gray-600)", fontSize: 14, fontWeight: 500 }}>
                <div style={{ width: 40, height: 40, background: "#fff", border: "1.5px solid var(--gray-200)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "var(--shadow)" }}>
                  ▶
                </div>
                <span>See how it works</span>
              </div>
            </div>

            {/* Stats */}
            <div className="animate animate-delay-3 flex gap-10 mt-12 pt-8" style={{ borderTop: "1px solid var(--gray-200)" }}>
              {[
                { num: "4,200+", label: "Projects Generated" },
                { num: "98%", label: "Student Satisfaction" },
                { num: "120+", label: "Nigerian Universities" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div style={{ fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 800, color: "var(--gray-900)" }}>
                    {stat.num.split("+")[0]}
                    <span style={{ color: "var(--blue)" }}>{stat.num.includes("+") ? "+" : stat.num.includes("%") ? "%" : ""}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--gray-500)", marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Floating cards */}
        <div
          style={{ position: "absolute", right: 40, top: 120, width: 300, display: "flex", flexDirection: "column", gap: 12 }}
          className="hidden lg:block"
        >
          {[
            { icon: "📄", title: "Chapter 3 Complete ✓", sub: "Research Methodology — 2,400 words", tag: "Done", tagVariant: "green" },
            { icon: "🤖", title: "AI Generating...", sub: "", typing: true, tag: null },
            { icon: "📚", title: "APA References Added", sub: "12 citations auto-formatted", tag: "Auto", tagVariant: "blue" },
          ].map((card, i) => (
            <div
              key={i}
              className="animate"
              style={{
                animationDelay: `${i * 0.1}s`,
                background: "#fff",
                borderRadius: "var(--radius)",
                border: "1px solid var(--gray-200)",
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                gap: 12,
                boxShadow: "var(--shadow-md)",
              }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, background: i === 0 ? "var(--blue-light)" : i === 1 ? "#FFF0EB" : "#DCFCE7" }}>
                {card.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--gray-800)" }}>{card.title}</div>
                {card.sub && <div style={{ fontSize: 12, color: "var(--gray-500)" }}>{card.sub}</div>}
                {card.typing && <div className="ai-typing"><span></span><span></span><span></span></div>}
              </div>
              {card.tag && <Badge variant={card.tagVariant as "blue" | "green"}>{card.tag}</Badge>}
            </div>
          ))}
        </div>
      </section>

      <Toast
        show={!!toast}
        title={toast?.title || ""}
        subtitle={toast?.sub}
        icon={toast?.icon || "⚡"}
        onClose={() => setToast(null)}
      />
    </>
  );
}

// ── NAV CLICK HANDLER ──
let gotoCreate: () => void;

// ── PROJECT TYPES ──
const projectTypes = [
  {
    type: "Thesis",
    icon: "📘",
    desc: "Full 5-chapter structure — Introduction, Literature Review, Methodology, Results, Discussion & Conclusion.",
    tags: [{ label: "5 Chapters", variant: "blue" as const }, { label: "Most Popular", variant: "green" as const }],
    color: "#1A6EFC",
    bg: "#EBF1FF",
  },
  {
    type: "Assignment",
    icon: "✏️",
    desc: "AI-structured assignment with introduction, body paragraphs, and conclusion formatted to your course requirements.",
    tags: [{ label: "Flexible Format", variant: "orange" as const }],
    color: "#FF6B35",
    bg: "#FFF0EB",
  },
  {
    type: "Research Proposal",
    icon: "🔬",
    desc: "Structured research proposal with problem statement, objectives, significance, and methodology outline.",
    tags: [{ label: "Academic Format", variant: "purple" as const }],
    color: "#8B5CF6",
    bg: "#F3F0FF",
  },
  {
    type: "Business Plan",
    icon: "📊",
    desc: "Professional business plan with executive summary, market analysis, financial projections, and implementation strategy.",
    tags: [{ label: "Entrepreneurship", variant: "green" as const }],
    color: "#22C55E",
    bg: "#DCFCE7",
  },
];

function ProjectTypes() {
  return (
    <section id="features" style={{ padding: "80px 0" }}>
      <div className="container">
        <div className="section-header" style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ display: "inline-block", background: "var(--blue-light)", color: "var(--blue)", padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 16 }}>
            Start Here
          </div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, color: "var(--gray-900)", marginBottom: 16 }}>
            What Are You Working On?
          </h2>
          <p style={{ fontSize: 16, color: "var(--gray-500)", maxWidth: 560, margin: "0 auto" }}>
            Choose your project type and let ProjectGenie build the perfect structure for you.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {projectTypes.map((p) => (
            <div
              key={p.type}
              className="cursor-pointer transition-all duration-200 hover:-translate-y-1"
              style={{
                background: "#fff",
                border: "1.5px solid var(--gray-200)",
                borderRadius: "var(--radius-lg)",
                padding: "28px 24px",
                position: "relative",
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = p.color;
                e.currentTarget.style.boxShadow = "var(--shadow-md)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--gray-200)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: p.color }} />
              <div style={{ width: 52, height: 52, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, marginBottom: 16, background: p.bg }}>
                {p.icon}
              </div>
              <h3 style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 700, color: "var(--gray-900)", marginBottom: 8 }}>
                {p.type}
              </h3>
              <p style={{ fontSize: 13, color: "var(--gray-500)", lineHeight: 1.6 }}>{p.desc}</p>
              <div className="flex items-center gap-2 mt-4">
                {p.tags.map((t) => (
                  <Badge key={t.label} variant={t.variant}>{t.label}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Button variant="primary" size="lg" onClick={() => window.location.href = "/create"}>
            Start Building Your Project →
          </Button>
        </div>
      </div>
    </section>
  );
}

// ── HOW IT WORKS ──
function HowItWorks() {
  return (
    <section id="how-it-works" style={{ padding: "80px 0", background: "var(--gray-50)" }}>
      <div className="container">
        <div className="section-header" style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ display: "inline-block", background: "var(--blue-light)", color: "var(--blue)", padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 16 }}>
            Process
          </div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, color: "var(--gray-900)", marginBottom: 16 }}>
            From Topic to <span style={{ color: "var(--blue)" }}>Complete Project</span>
          </h2>
          <p style={{ fontSize: 16, color: "var(--gray-500)", maxWidth: 560, margin: "0 auto" }}>
            Four simple steps and you get a fully structured, AI-generated academic document.
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: "flex", position: "relative", margin: "40px 0" }}>
          <div style={{ position: "absolute", top: 28, left: 0, right: 0, height: 2, background: "var(--gray-200)", zIndex: 0 }} />
          {[
            { num: 1, label: "Select Type", sub: "Thesis, Assignment, etc.", done: true },
            { num: 2, label: "Enter Details", sub: "Topic, School, Department", done: true },
            { num: 3, label: "AI Generates", sub: "Preview first 30% free", active: true },
            { num: 4, label: "Unlock & Edit", sub: "Download Word/PDF", done: false },
          ].map((s, i) => (
            <div key={s.num} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", position: "relative", zIndex: 1 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: s.done ? "var(--blue)" : s.active ? "#fff" : "#fff",
                  border: `2px solid ${s.done ? "var(--blue)" : s.active ? "var(--blue)" : "var(--gray-200)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-head)",
                  fontSize: 18,
                  fontWeight: 800,
                  color: s.done ? "#fff" : s.active ? "var(--blue)" : "var(--gray-400)",
                  marginBottom: 16,
                  ...(s.active ? { boxShadow: "0 0 0 4px rgba(26,110,252,0.15)" } : {}),
                }}
              >
                {s.done ? "✓" : s.num}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: s.done || s.active ? "var(--blue)" : "var(--gray-600)" }}>{s.label}</div>
              <div style={{ fontSize: 11, color: "var(--gray-400)", marginTop: 4 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Features grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, marginTop: 48 }}>
          {[
            { icon: "🎓", title: "Nigerian University Standards", desc: "Adapted formatting for UNILAG, OAU, UNIBEN, DELSU, UI, ABU and 120+ other Nigerian universities.", bg: "#EBF1FF" },
            { icon: "📎", title: "Supervisor Guideline Upload", desc: "Upload your supervisor's PDF or DOCX guidelines — AI extracts rules and adapts every section automatically.", bg: "#FFF0EB" },
            { icon: "📚", title: "Auto Referencing", desc: "APA, MLA, and Harvard referencing inserted automatically with a full formatted reference list.", bg: "#DCFCE7" },
            { icon: "✏️", title: "Powerful AI Editor", desc: "Rewrite, Expand, Simplify, Humanize — six AI tools to refine every paragraph to your voice.", bg: "#F3F0FF" },
            { icon: "📥", title: "Professional Downloads", desc: "Export to Word (.docx) or PDF with title page, table of contents, and proper academic formatting.", bg: "#FAEEDA" },
            { icon: "🔒", title: "AI-Detection Reduction", desc: "Built-in humanization tools reduce AI detection risk. Writing quality score with plagiarism risk indicator.", bg: "#FCE7F3" },
          ].map((f) => (
            <div
              key={f.title}
              style={{
                background: "#fff",
                border: "1px solid var(--gray-200)",
                borderRadius: "var(--radius-lg)",
                padding: "28px 24px",
                transition: "all .2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--blue)";
                e.currentTarget.style.boxShadow = "var(--shadow)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--gray-200)";
                e.currentTarget.style.boxShadow = "none";
              }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 16, background: f.bg }}>
                {f.icon}
              </div>
              <h3 style={{ fontFamily: "var(--font-head)", fontSize: 16, fontWeight: 700, color: "var(--gray-900)", marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: "var(--gray-500)", lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── PRICING ──
function Pricing() {
  return (
    <section id="pricing" style={{ padding: "80px 0" }}>
      <div className="container">
        <div className="section-header" style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ display: "inline-block", background: "var(--blue-light)", color: "var(--blue)", padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 16 }}>
            Pricing
          </div>
          <h2 style={{ fontFamily: "var(--font-head)", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, color: "var(--gray-900)", marginBottom: 16 }}>
            Simple, Transparent <span style={{ color: "var(--blue)" }}>Pricing</span>
          </h2>
          <p style={{ fontSize: 16, color: "var(--gray-500)", maxWidth: 560, margin: "0 auto" }}>
            Pay per project or subscribe for unlimited access. Cancel anytime.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, maxWidth: 1000, margin: "0 auto" }}>
          {[
            {
              name: "Per Project",
              desc: "Pay once, own it forever",
              price: "₦2,500",
              features: [
                { text: "1 complete project", included: true },
                { text: "All 5 chapters (Thesis)", included: true },
                { text: "APA / MLA / Harvard refs", included: true },
                { text: "Word & PDF download", included: true },
                { text: "AI editing tools", included: true },
                { text: "Supervisor upload", included: false },
                { text: "Plagiarism indicator", included: false },
              ],
            },
            {
              name: "Monthly Plan",
              desc: "Perfect for active students",
              price: "₦6,500",
              popular: true,
              badge: "⭐ MOST POPULAR",
              features: [
                { text: "Unlimited projects", included: true },
                { text: "All project types", included: true },
                { text: "APA / MLA / Harvard refs", included: true },
                { text: "Word & PDF download", included: true },
                { text: "All AI editing tools", included: true },
                { text: "Supervisor guideline upload", included: true },
                { text: "Plagiarism risk indicator", included: true },
              ],
            },
            {
              name: "Yearly Plan",
              desc: "Best value — save 40%",
              price: "₦46,800",
              save: "You save ₦31,200/year",
              features: [
                { text: "Everything in Monthly", included: true },
                { text: "Priority AI generation", included: true },
                { text: "Writing quality score", included: true },
                { text: "Gamification & XP rewards", included: true },
                { text: "Early access to new features", included: true },
                { text: "24/7 priority support", included: true },
                { text: "Team / Group projects (beta)", included: true },
              ],
            },
          ].map((plan) => (
            <div
              key={plan.name}
              style={{
                background: "#fff",
                border: `1.5px solid ${plan.popular ? "var(--blue)" : "var(--gray-200)"}`,
                borderRadius: "var(--radius-xl)",
                padding: "36px 32px",
                position: "relative",
                ...(plan.popular ? { boxShadow: "0 8px 40px rgba(26,110,252,0.15)" } : {}),
              }}
            >
              {plan.badge && (
                <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: "var(--blue)", color: "#fff", padding: "5px 18px", borderRadius: 100, fontSize: 12, fontWeight: 700, letterSpacing: "0.5px", whiteSpace: "nowrap" }}>
                  {plan.badge}
                </div>
              )}
              <div style={{ fontFamily: "var(--font-head)", fontSize: 18, fontWeight: 700, color: "var(--gray-900)", marginBottom: 4 }}>{plan.name}</div>
              <div style={{ fontSize: 13, color: "var(--gray-500)", marginBottom: 20 }}>{plan.desc}</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 4 }}>
                <span style={{ fontSize: 18, fontWeight: 600, color: "var(--gray-600)" }}>₦</span>
                <span style={{ fontFamily: "var(--font-head)", fontSize: 48, fontWeight: 800, color: "var(--gray-900)" }}>{plan.price.replace("₦", "")}</span>
                <span style={{ fontSize: 13, color: "var(--gray-500)" }}>{plan.price.includes("/") ? "" : ""}</span>
              </div>
              {plan.save && <div style={{ fontSize: 12, color: "#16A34A", fontWeight: 600, marginTop: 4, marginBottom: 16 }}>{plan.save}</div>}
              <div style={{ height: 1, background: "var(--gray-200)", margin: "20px 0" }} />
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
                {plan.features.map((f) => (
                  <li key={f.text} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: f.included ? "var(--gray-600)" : "var(--gray-400)" }}>
                    <span style={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      fontWeight: 700,
                      flexShrink: 0,
                      lineHeight: 20,
                      textAlign: "center",
                      background: f.included ? "var(--blue-light)" : "var(--gray-100)",
                      color: f.included ? "var(--blue)" : "var(--gray-400)",
                    }}>
                      {f.included ? "✓" : "×"}
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>
              <Button variant={plan.popular ? "primary" : "outline"} className="w-full justify-center">Buy Project</Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── FAQ ──
const faqs = [
  {
    q: "Is this detectable as AI content?",
    a: "ProjectGenie includes a built-in Humanization tool that restructures AI-generated text to mirror natural student writing patterns. We also show a real-time AI-detection risk score. While no tool guarantees 100% undetectability, our humanized output significantly reduces risk.",
  },
  {
    q: "Which universities are supported?",
    a: "We support formatting standards for 120+ Nigerian universities including UNILAG, OAU, UI, UNIBEN, DELSU, ABU, UNIPORT, NOUN, and more. You can also upload custom supervisor guidelines for any institution.",
  },
  {
    q: "Can I edit the AI-generated content?",
    a: "Yes! Every section is fully editable in our built-in rich text editor. You can rewrite, expand, simplify, or add to any paragraph. The AI is a starting point — your voice and input matter.",
  },
  {
    q: "What referencing styles are available?",
    a: "We support APA 7th Edition, MLA 9th Edition, Harvard, and Chicago referencing. Select your style once and all citations and your reference list are auto-formatted throughout the document.",
  },
  {
    q: "How does the supervisor guideline upload work?",
    a: "Upload your supervisor's PDF, DOCX, or image file. Our AI extracts key formatting rules, structure requirements, and specific instructions. You review the extracted rules, select which to apply, and every AI generation follows those guidelines.",
  },
];

function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" style={{ padding: "80px 0" }}>
      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 60 }}>
          <div>
            <div style={{ display: "inline-block", background: "var(--blue-light)", color: "var(--blue)", padding: "5px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 16 }}>
              FAQ
            </div>
            <h2 style={{ fontFamily: "var(--font-head)", fontSize: 32, fontWeight: 800, color: "var(--gray-900)", marginBottom: 16, textAlign: "left" }}>
              Frequently Asked <span style={{ color: "var(--blue)" }}>Questions</span>
            </h2>
            <p style={{ color: "var(--gray-500)", marginTop: 16, fontSize: 14 }}>
              Still have questions? <a href="#" style={{ color: "var(--blue)", fontWeight: 600 }}>Contact our support team</a>
            </p>
          </div>
          <div>
            {faqs.map((faq, i) => (
              <div
                key={i}
                style={{ border: "1px solid var(--gray-200)", borderRadius: "var(--radius)", overflow: "hidden", marginBottom: 12 }}
              >
                <div
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  style={{
                    padding: "18px 24px",
                    fontSize: 15,
                    fontWeight: 600,
                    color: "var(--gray-800)",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    background: openIndex === i ? "var(--gray-50)" : "#fff",
                    transition: "background .2s",
                  }}
                >
                  {faq.q}
                  <span style={{ fontSize: 18, transition: "transform .3s", transform: openIndex === i ? "rotate(180deg)" : "rotate(0deg)", color: "var(--gray-400)" }}>
                    ▾
                  </span>
                </div>
                {openIndex === i && (
                  <div style={{ padding: "0 24px 18px", fontSize: 14, color: "var(--gray-600)", lineHeight: 1.7, background: "#fff" }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── CTA BANNER ──
function CTABanner() {
  const router = useRouter();
  return (
    <section style={{ background: "linear-gradient(135deg, #0F172A, #1E293B)", padding: "80px 0" }}>
      <div className="container" style={{ textAlign: "center" }}>
        <div style={{ display: "inline-block", background: "var(--blue-light)", color: "var(--blue)", padding: "6px 14px", borderRadius: 100, fontSize: 12, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", margin: "0 auto 24px" }}>
          🚀 No Credit Card Required
        </div>
        <h2 style={{ fontFamily: "var(--font-head)", fontSize: 42, fontWeight: 800, color: "#fff", marginBottom: 16 }}>
          Start Your Project <em style={{ color: "var(--orange)", fontStyle: "normal" }}>Today</em>
        </h2>
        <p style={{ color: "var(--gray-400)", fontSize: 17, maxWidth: 500, margin: "0 auto 36px" }}>
          Join 4,200+ Nigerian students who've submitted better academic work with ProjectGenie.
        </p>
        <Button variant="orange" size="lg" onClick={() => window.location.href = "/create"}>Generate My First Project Free</Button>
      </div>
    </section>
  );
}

// ── FOOTER ──
function Footer() {
  return (
    <footer style={{ background: "var(--gray-900)", color: "#fff", padding: "60px 0 24px" }}>
      <div className="container">
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>
          <div>
            <div className="flex items-center gap-2" style={{ fontFamily: "var(--font-head)", fontSize: 20, fontWeight: 700, color: "#fff" }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <rect width="28" height="28" rx="8" fill="#1A6EFC" />
                <path d="M7 14L11 18L21 8" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="21" cy="8" r="3" fill="#FF6B35" />
              </svg>
              ProjectGenie
            </div>
            <p style={{ fontSize: 14, color: "var(--gray-400)", marginTop: 12, maxWidth: 280, lineHeight: 1.7 }}>
              AI-powered academic writing platform built for Nigerian university students. Powered by Anthropic Claude.
            </p>
            <div className="flex gap-3 mt-5">
              {["𝕏", "in", "ig"].map((s) => (
                <div key={s} style={{ width: 36, height: 36, borderRadius: 8, background: "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, cursor: "pointer", transition: "background .2s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--blue)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,.08)")}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
          {[
            { title: "Product", links: ["Features", "Pricing", "How It Works", "Templates"] },
            { title: "Resources", links: ["Blog", "Sample Projects", "Formatting Guides", "University Standards"] },
            { title: "Company", links: ["About", "Contact", "Privacy Policy", "Terms of Service"] },
          ].map((col) => (
            <div key={col.title}>
              <h5 style={{ fontFamily: "var(--font-head)", fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 16 }}>{col.title}</h5>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                {col.links.map((l) => (
                  <li key={l}>
                    <a href="#" style={{ fontSize: 14, color: "var(--gray-400)", transition: "color .2s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "var(--gray-400)")}
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 24, borderTop: "1px solid rgba(255,255,255,.08)", fontSize: 13, color: "var(--gray-500)" }}>
          <span>© 2025 ProjectGenie. All rights reserved.</span>
          <span>Powered by Anthropic Claude AI</span>
        </div>
      </div>
    </footer>
  );
}

// ── PAGE ──
export default function HomePage() {
  return (
    <>
      <Nav />
      <Hero />
      <ProjectTypes />
      <HowItWorks />
      <Pricing />
      <FAQ />
      <CTABanner />
      <Footer />
    </>
  );
}
