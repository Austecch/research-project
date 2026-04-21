const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");

// ── CREATE PROJECT ──────────────────────────────────────────────────────
router.post("/", authMiddleware, async (req, res, next) => {
  try {
    const { title, type, university, department, level, referencingStyle } = req.body;

    if (!title || !type) {
      return res.status(400).json({ error: "Title and type are required" });
    }

    const project = await prisma.project.create({
      data: {
        userId: req.user.id,
        title,
        type: type.toUpperCase(),
        university,
        department,
        level,
        referencingStyle: referencingStyle || "APA",
        chapters: {
          create: getChapterTemplate(type),
        },
      },
      include: {
        chapters: { orderBy: { number: "asc" } },
      },
    });

    // Award XP
    await prisma.user.update({
      where: { id: req.user.id },
      data: { xp: { increment: 10 } },
    });

    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});

// ── LIST MY PROJECTS ────────────────────────────────────────────────────
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        chapters: { select: { id: true, number: true, status: true } },
      },
    });
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

// ── GET ONE PROJECT ─────────────────────────────────────────────────────
router.get("/:id", authMiddleware, async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        chapters: {
          orderBy: { number: "asc" },
          include: { sections: { orderBy: { order: "asc" } } },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json(project);
  } catch (err) {
    next(err);
  }
});

// ── UPDATE PROJECT ──────────────────────────────────────────────────────
router.put("/:id", authMiddleware, async (req, res, next) => {
  try {
    const { title, status, university, department, level, referencingStyle, extractedRules, progress } = req.body;

    const existing = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Project not found" });
    }

    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: { title, status, university, department, level, referencingStyle, extractedRules, progress },
    });

    res.json(project);
  } catch (err) {
    next(err);
  }
});

// ── DELETE PROJECT ──────────────────────────────────────────────────────
router.delete("/:id", authMiddleware, async (req, res, next) => {
  try {
    const existing = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      return res.status(404).json({ error: "Project not found" });
    }

    await prisma.project.delete({ where: { id: req.params.id } });
    res.json({ message: "Project deleted" });
  } catch (err) {
    next(err);
  }
});

// ── TEMPLATE GENERATOR ──────────────────────────────────────────────────
function getChapterTemplate(type) {
  switch (type?.toUpperCase()) {
    case "THESIS":
      return [
        { number: 1, title: "Introduction", order: 1, sections: { create: sectionTemplates.intro } },
        { number: 2, title: "Literature Review", order: 2, sections: { create: sectionTemplates.literature } },
        { number: 3, title: "Methodology", order: 3, sections: { create: sectionTemplates.methodology } },
        { number: 4, title: "Results", order: 4, sections: { create: sectionTemplates.results } },
        { number: 5, title: "Discussion & Conclusion", order: 5, sections: { create: sectionTemplates.conclusion } },
      ];
    case "ASSIGNMENT":
      return [
        { number: 1, title: "Introduction", order: 1, sections: { create: sectionTemplates.intro } },
        { number: 2, title: "Main Body", order: 2, sections: { create: [{ title: "Analysis", order: 1 }, { title: "Arguments & Evidence", order: 2 }] } },
        { number: 3, title: "Conclusion", order: 3, sections: { create: [{ title: "Summary", order: 1 }, { title: "References", order: 2 }] } },
      ];
    case "RESEARCH_PROPOSAL":
      return [
        { number: 1, title: "Introduction", order: 1, sections: { create: sectionTemplates.intro } },
        { number: 2, title: "Literature Review", order: 2, sections: { create: [{ title: "Theoretical Framework", order: 1 }, { title: "Empirical Studies", order: 2 }] } },
        { number: 3, title: "Methodology", order: 3, sections: { create: sectionTemplates.methodology } },
        { number: 4, title: "Work Plan & Budget", order: 4, sections: { create: [{ title: "Timeline", order: 1 }, { title: "Budget Justification", order: 2 }] } },
      ];
    case "BUSINESS_PLAN":
      return [
        { number: 1, title: "Executive Summary", order: 1, sections: { create: [{ title: "Business Overview", order: 1 }, { title: "Market Opportunity", order: 2 }] } },
        { number: 2, title: "Market Analysis", order: 2, sections: { create: [{ title: "Industry Overview", order: 1 }, { title: "Competitive Landscape", order: 2 }] } },
        { number: 3, title: "Product & Strategy", order: 3, sections: { create: [{ title: "Product Description", order: 1 }, { title: "Go-to-Market Strategy", order: 2 }] } },
        { number: 4, title: "Financial Projections", order: 4, sections: { create: [{ title: "Revenue Model", order: 1 }, { title: "Cash Flow Forecast", order: 2 }] } },
        { number: 5, title: "Appendix", order: 5, sections: { create: [{ title: "Supporting Documents", order: 1 }] } },
      ];
    default:
      return [
        { number: 1, title: "Chapter 1", order: 1, sections: { create: [{ title: "Introduction", order: 1 }] } },
      ];
  }
}

const sectionTemplates = {
  intro: [
    { title: "Background of the Study", order: 1 },
    { title: "Statement of the Problem", order: 2 },
    { title: "Objectives of the Study", order: 3 },
    { title: "Research Questions", order: 4 },
    { title: "Significance of the Study", order: 5 },
    { title: "Scope & Limitations", order: 6 },
  ],
  literature: [
    { title: "Conceptual Framework", order: 1 },
    { title: "Theoretical Review", order: 2 },
    { title: "Empirical Review", order: 3 },
    { title: "Conceptual Gap", order: 4 },
  ],
  methodology: [
    { title: "Research Design", order: 1 },
    { title: "Population & Sampling", order: 2 },
    { title: "Data Collection Instrument", order: 3 },
    { title: "Validity & Reliability", order: 4 },
    { title: "Data Analysis Technique", order: 5 },
  ],
  results: [
    { title: "Data Presentation", order: 1 },
    { title: "Results Analysis", order: 2 },
    { title: "Discussion of Findings", order: 3 },
  ],
  conclusion: [
    { title: "Summary of Findings", order: 1 },
    { title: "Conclusion", order: 2 },
    { title: "Recommendations", order: 3 },
    { title: "References", order: 4 },
  ],
};

module.exports = router;
