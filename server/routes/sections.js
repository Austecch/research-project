const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");

// GET /api/sections/:id
router.get("/:id", authMiddleware, async (req, res, next) => {
  try {
    const section = await prisma.section.findFirst({
      where: {
        id: req.params.id,
        chapter: { project: { userId: req.user.id } },
      },
    });
    if (!section) return res.status(404).json({ error: "Section not found" });
    res.json(section);
  } catch (err) {
    next(err);
  }
});

// PUT /api/sections/:id — update content
router.put("/:id", authMiddleware, async (req, res, next) => {
  try {
    const { content, title, status, aiScore } = req.body;

    const existing = await prisma.section.findFirst({
      where: { id: req.params.id, chapter: { project: { userId: req.user.id } } },
    });
    if (!existing) return res.status(404).json({ error: "Section not found" });

    const wordCount = content
      ? content.replace(/<[^>]*>/g, "").split(/\s+/).filter(Boolean).length
      : existing.wordCount;

    const section = await prisma.section.update({
      where: { id: req.params.id },
      data: { content, title, status, wordCount, aiScore },
    });

    // Mark chapter as in_progress if any section is updated
    if (content && existing.status === "NOT_STARTED") {
      await prisma.chapter.update({
        where: { id: existing.chapterId },
        data: { status: "IN_PROGRESS" },
      });
    }

    res.json(section);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
