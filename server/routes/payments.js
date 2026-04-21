const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");

// ── GET MY PAYMENTS ─────────────────────────────────────────────────────
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(payments);
  } catch (err) {
    next(err);
  }
});

// ── INITIATE PAYSTACK PAYMENT ───────────────────────────────────────────
router.post("/paystack/initiate", authMiddleware, async (req, res, next) => {
  try {
    const { plan, amount } = req.body;
    const paystack = require("paystack")(process.env.PAYSTACK_SECRET_KEY);

    const koboAmount = Math.round(amount * 100); // Convert NGN to kobo

    const transaction = await paystack.transaction.initialize({
      email: req.user.email,
      amount: koboAmount,
      currency: "NGN",
      metadata: { userId: req.user.id, plan },
      callback_url: `${process.env.FRONTEND_URL}/dashboard?payment=success`,
    });

    // Create pending payment record
    await prisma.payment.create({
      data: {
        userId: req.user.id,
        amount: koboAmount,
        currency: "NGN",
        provider: "PAYSTACK",
        status: "PENDING",
        providerRef: transaction.data.reference,
        description: `Plan: ${plan}`,
      },
    });

    res.json({ authorizationUrl: transaction.data.authorization_url });
  } catch (err) {
    next(err);
  }
});

// ── INITIATE FLUTTERWAVE PAYMENT ───────────────────────────────────────
router.post("/flutterwave/initiate", authMiddleware, async (req, res, next) => {
  try {
    const { plan, amount } = req.body;

    const flutterwave = require("flutterwave")(process.env.FLUTTERWAVE_PUBLIC_KEY, process.env.FLUTTERWAVE_SECRET_KEY);

    const txRef = `PG_${Date.now()}_${req.user.id}`;

    const transaction = await flutterwave.initiate({
      tx_ref: txRef,
      amount,
      currency: "NGN",
      redirect_url: `${process.env.FRONTEND_URL}/dashboard?payment=success`,
      customer: { email: req.user.email },
      meta: { userId: req.user.id, plan },
    });

    await prisma.payment.create({
      data: {
        userId: req.user.id,
        amount: Math.round(amount * 100),
        currency: "NGN",
        provider: "FLUTTERWAVE",
        status: "PENDING",
        providerRef: txRef,
        description: `Plan: ${plan}`,
      },
    });

    res.json({ link: transaction.data.link });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
