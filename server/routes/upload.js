const express = require("express");
const multer = require("multer");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");
const { uploadFile, isConfigured } = require("../utils/s3");

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".docx", ".doc", ".png", ".jpg", ".jpeg"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF, DOCX, DOC, PNG, and JPG files are allowed"));
    }
  },
});

// Wrap multer to add file metadata for S3
const uploadMiddleware = (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
};

// ── UPLOAD SUPERVISOR GUIDELINES ───────────────────────────────────────
router.post("/guidelines", authMiddleware, uploadMiddleware, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const fileData = {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      buffer: req.file.buffer,
    };

    let fileUrl = null;
    let s3Key = null;

    if (isConfigured()) {
      const result = await uploadFile(fileData, "guidelines");
      fileUrl = result.url;
      s3Key = result.key;
    }

    res.json({
      filename: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      fileUrl,
      s3Key,
    });
  } catch (err) {
    next(err);
  }
});

// ── UPDATE PROJECT GUIDELINES ───────────────────────────────────────────
router.put("/guidelines/:projectId", authMiddleware, async (req, res, next) => {
  try {
    const { rules, fileUrl, s3Key } = req.body;

    const project = await prisma.project.findFirst({
      where: { id: req.params.projectId, userId: req.user.id },
    });
    if (!project) return res.status(404).json({ error: "Project not found" });

    const updated = await prisma.project.update({
      where: { id: req.params.projectId },
      data: { extractedRules: rules, guidelinesFileUrl: fileUrl, guidelinesS3Key: s3Key },
    });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
