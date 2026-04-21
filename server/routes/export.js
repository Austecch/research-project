const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { generateDocxBuffer } = require("../utils/export");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// ── EXPORT PROJECT ───────────────────────────────────────────────
router.get("/docx/:projectId", authMiddleware, async (req, res, next) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.projectId, userId: req.user.id },
      include: {
        chapters: {
          include: {
            sections: true,
          },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const buffer = await generateDocxBuffer(project, project.chapters);

    const filename = `${project.title.replace(/[^a-z0-9]/gi, "_")}.docx`;

    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

module.exports = router;