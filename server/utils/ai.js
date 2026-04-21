const Anthropic = require("@anthropic-ai/sdk");
const anthropic = new Anthropic();

const MODEL = "claude-sonnet-4-7-20250514";

const SYSTEM_PROMPT = `You are ProjectGenie, an AI academic writing assistant specialized in Nigerian university standards. You generate well-structured, properly cited academic content following APA 7th Edition guidelines. Your writing should be clear, formal, and evidence-based. Never fabricate statistics or citations — use placeholder citations like (Author, Year) when specific references aren't provided.`;

// ── GENERATE SECTION ─────────────────────────────────────────────────────
async function generateSection({ type, chapterTitle, sectionTitle, projectTitle, university, referencingStyle, context }) {
  const prompt = buildPrompt({ type, chapterTitle, sectionTitle, projectTitle, university, referencingStyle, context });

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";

  // Extract references if present
  const references = extractReferences(text, referencingStyle);

  return { content: formatContent(text), references };
}

// ── EXTRACT GUIDELINES FROM PDF TEXT ─────────────────────────────────────
async function extractGuidelines(text) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: `You are an expert academic editor. Extract all formatting rules, structure requirements, and special instructions from the provided supervisor guideline document. Return a JSON array of rule objects with fields: rule (string), category (e.g. "Font & Spacing", "Structure", "References", "Content"), and priority ("required" | "optional"). Be specific and comprehensive.`,
    messages: [{ role: "user", content: `Extract the rules from this document:\n\n${text.slice(0, 8000)}` }],
  });

  try {
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    const jsonMatch = text.match(/\[[\s\S]*\]/) || text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : [];
  } catch {
    return [];
  }
}

// ── HUMANIZE CONTENT ─────────────────────────────────────────────────────
async function humanizeContent(content) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: `You are an expert at rewriting AI-generated text to sound natural and human-written. Restructure sentences, vary word choice, adjust rhythm and flow, and maintain the original meaning. The goal is to pass AI detection tools while preserving academic quality. Avoid overused AI phrases like "It is important to note that", "In conclusion", "Furthermore".`,
    messages: [{ role: "user", content: `Rewrite this text to sound naturally human-written while keeping the same meaning and academic tone:\n\n${content.slice(0, 4000)}` }],
  });

  return response.content[0].type === "text" ? response.content[0].text : content;
}

// ── QUALITY SCORE ───────────────────────────────────────────────────────
async function scoreQuality(content) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: `You are an academic writing quality evaluator. Analyze the provided text and return a JSON object with these fields:
- overall: number (0-100) overall quality score
- clarity: number (0-100)
- academicTone: number (0-100)
- aiRisk: number (0-100, lower is better/less AI-like)
- originality: number (0-100)
- strengths: string[] (2-3 key strengths)
- improvements: string[] (2-3 specific improvements)
- wordCount: number (actual word count)`,
    messages: [{ role: "user", content: `Evaluate this academic text:\n\n${content.slice(0, 2000)}` }],
  });

  try {
    const text = response.content[0].type === "text" ? response.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { overall: 70 };
  } catch {
    return { overall: 70, clarity: 75, academicTone: 80, aiRisk: 40, originality: 85 };
  }
}

// ── ADD REFERENCES ────────────────────────────────────────────────────────
async function addReferences({ style, projectTitle }) {
  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system: `You are an academic referencing expert. Generate realistic APA 7th Edition style references relevant to the project title. Use placeholder journal names, publishers, and years. Format each reference on its own line. Do not fabricate specific DOIs or exact page numbers.`,
    messages: [{ role: "user", content: `Generate 8-12 academic references for: "${projectTitle}"\n\nFormat: APA 7th Edition, one per line.` }],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return text.split("\n").filter(Boolean).slice(0, 12);
}

// ── PROMPT BUILDER ──────────────────────────────────────────────────────
function buildPrompt({ type, chapterTitle, sectionTitle, projectTitle, university, referencingStyle, context }) {
  const universityNote = university ? `This project is for ${university}. Follow their specific formatting guidelines.` : "";

  const contextSection = context?.previousSections?.length
    ? `\n\nContext from previous sections:\n${context.previousSections.map((s) => `[Section]: ${s?.slice(0, 500)}`).join("\n\n")}`
    : "";

  return `Write the "${sectionTitle}" section for a ${type} titled "${projectTitle}". This is Chapter: ${chapterTitle}.

Requirements:
- Format: ${referencingStyle || "APA 7th Edition"}
- Include properly formatted in-text citations using (Author, Year) format
- ${universityNote}
- Word count target: 400-600 words
- Be specific, avoid vague/generic statements
- Use Nigerian and African examples where relevant
- Do not use emojis, keep formal academic tone${contextSection}

Write the section now:`;
}

// ── HELPERS ──────────────────────────────────────────────────────────────
function formatContent(text) {
  // Convert markdown-like text to structured HTML paragraphs
  return text
    .split(/\n\n+/)
    .map((p) => `<p>${p.trim()}</p>`)
    .join("\n");
}

function extractReferences(text, style) {
  // Extract (Author, Year) patterns and build a reference list
  const citations = [...new Set(text.match(/\([A-Z][a-zA-Z]+(?:\s+(?:&|,)\s+[A-Z][a-zA-Z]+)*,\s*\d{4}[a-z]?\)/g) || [])];
  return citations;
}

module.exports = { generateSection, extractGuidelines, humanizeContent, scoreQuality, addReferences };
