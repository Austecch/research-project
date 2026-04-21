const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");

// ── AI GENERATE SECTION ─────────────────────────────────────────────────
router.post("/generate", authMiddleware, async (req, res, next) => {
  try {
    const { projectId, sectionId, prompt } = req.body;

    const { generateSection } = require("../utils/ai");

    const section = await prisma.section.findFirst({
      where: { id: sectionId, chapter: { project: { userId: req.user.id } } },
      include: {
        chapter: { include: { project: true, sections: { orderBy: { order: "asc" } } } },
      },
    });

    if (!section) {
      return res.status(404).json({ error: "Section not found" });
    }

    const { content, references } = await generateSection({
      type: section.chapter.project.type,
      chapterTitle: section.chapter.title,
      sectionTitle: section.title,
      projectTitle: section.chapter.project.title,
      university: section.chapter.project.university,
      referencingStyle: section.chapter.project.referencingStyle,
      context: {
        allSections: section.chapter.sections.map((s) => ({ title: s.title, content: s.content })),
        previousSections: section.chapter.sections.filter((s) => s.order < section.order).map((s) => s.content),
      },
    });

    // Save generated content
    const updated = await prisma.section.update({
      where: { id: sectionId },
      data: {
        content,
        status: "COMPLETE",
        wordCount: content.replace(/<[^>]*>/g, "").split(/\s+/).filter(Boolean).length,
      },
    });

    // Award XP
    const wordCount = updated.wordCount;
    const xpEarned = Math.ceil(wordCount / 100) * 5;
    await prisma.user.update({
      where: { id: req.user.id },
      data: { xp: { increment: xpEarned } },
    });

    res.json({ section: updated, references, xpEarned });
  } catch (err) {
    next(err);
  }
});

// ── EXTRACT SUPERVISOR GUIDELINES ───────────────────────────────────────
router.post("/extract-guidelines", authMiddleware, async (req, res, next) => {
  try {
    const { text } = req.body;
    const { extractGuidelines } = require("../utils/ai");
    const rules = await extractGuidelines(text);
    res.json({ rules });
  } catch (err) {
    next(err);
  }
});

// ── HUMANIZE CONTENT ────────────────────────────────────────────────────
router.post("/humanize", authMiddleware, async (req, res, next) => {
  try {
    const { content } = req.body;
    const { humanizeContent } = require("../utils/ai");
    const humanized = await humanizeContent(content);
    res.json({ content: humanized });
  } catch (err) {
    next(err);
  }
});

// ── QUALITY SCORE ────────────────────────────────────────────────────────
router.post("/quality-score", authMiddleware, async (req, res, next) => {
  try {
    const { content } = req.body;
    const { scoreQuality } = require("../utils/ai");
    const score = await scoreQuality(content);
    res.json(score);
  } catch (err) {
    next(err);
  }
});

// ── ADD REFERENCES ──────────────────────────────────────────────────────
router.post("/add-references", authMiddleware, async (req, res, next) => {
  try {
    const { projectId, sectionId } = req.body;
    const { addReferences } = require("../utils/ai");

    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: req.user.id },
    });
    if (!project) return res.status(404).json({ error: "Project not found" });

    const references = await addReferences({
      style: project.referencingStyle,
      projectTitle: project.title,
    });

    res.json({ references });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
