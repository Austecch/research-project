const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");

// GET /api/chapters/:projectId — all chapters for a project
router.get("/:projectId", authMiddleware, async (req, res, next) => {
  try {
    const chapters = await prisma.chapter.findMany({
      where: {
        projectId: req.params.projectId,
        project: { userId: req.user.id },
      },
      orderBy: { number: "asc" },
      include: { sections: { orderBy: { order: "asc" } } },
    });
    res.json(chapters);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/chapters/:id — update chapter status
router.patch("/:id", authMiddleware, async (req, res, next) => {
  try {
    const { status } = req.body;

    const chapter = await prisma.chapter.findFirst({
      where: { id: req.params.id, project: { userId: req.user.id } },
      include: { project: true },
    });
    if (!chapter) return res.status(404).json({ error: "Chapter not found" });

    const updated = await prisma.chapter.update({
      where: { id: req.params.id },
      data: { status },
    });

    // Recalculate project progress
    const allChapters = await prisma.chapter.findMany({
      where: { projectId: chapter.projectId },
      include: { sections: true },
    });

    const totalSections = allChapters.reduce((sum, ch) => sum + ch.sections.length, 0);
    const doneSections = allChapters.reduce((sum, ch) => {
      return sum + ch.sections.filter((s) => s.status === "COMPLETE").length;
    }, 0);

    const progress = totalSections > 0 ? Math.round((doneSections / totalSections) * 100) : 0;

    await prisma.project.update({
      where: { id: chapter.projectId },
      data: { progress },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
