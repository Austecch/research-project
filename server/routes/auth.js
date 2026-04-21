const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();

// ── REGISTER ────────────────────────────────────────────────────────────
router.post("/register", async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, passwordHash, name: name || null },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });

    // Award "first_thesis" badge placeholder
    const badge = await prisma.badge.findUnique({ where: { key: "first_thesis" } });
    if (badge) {
      await prisma.userBadge.upsert({
        where: { userId_badgeId: { userId: user.id, badgeId: badge.id } },
        create: { userId: user.id, badgeId: badge.id },
        update: {},
      });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({ user, token });
  } catch (err) {
    next(err);
  }
});

// ── LOGIN ───────────────────────────────────────────────────────────────
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        subscription: true,
        badges: { include: { badge: true } },
      },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err) {
    next(err);
  }
});

// ── GET ME ───────────────────────────────────────────────────────────────
router.get("/me", require("../middleware/auth").authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    include: {
      subscription: true,
      badges: { include: { badge: true } },
    },
  });
  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

// ── UPDATE PROFILE ──────────────────────────────────────────────────────
router.put("/me", require("../middleware/auth").authMiddleware, async (req, res, next) => {
  try {
    const { name, university, department, level } = req.body;
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { name, university, department, level },
      select: { id: true, email: true, name: true, university: true, department: true, level: true },
    });
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// ── GOOGLE OAUTH ───────────────────────────────────────────────────────
router.post("/google", async (req, res, next) => {
  try {
    const { googleToken } = req.body;
    // In production: verify with Google OAuth2 token introspection
    // For now, decode the JWT from the frontend
    const { OAuth2Client } = require("google-auth-library");
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    const ticket = await client.verifyIdToken({
      idToken: googleToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { email, name, picture } = ticket.getPayload();

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: { email, name, avatarUrl: picture },
        select: { id: true, email: true, name: true, role: true, avatarUrl: true },
      });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ user, token });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
