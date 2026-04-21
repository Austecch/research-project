const express = require("express");
const { PrismaClient } = require("@prisma/client");

const router = express.Router();
const prisma = new PrismaClient();
const { authMiddleware } = require("../middleware/auth");

// ── GET MY SUBSCRIPTION ─────────────────────────────────────────────────
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: req.user.id },
    });
    res.json(subscription || { plan: "FREE" });
  } catch (err) {
    next(err);
  }
});

// ── CREATE STRIPE CHECKOUT ─────────────────────────────────────────────
router.post("/create-checkout", authMiddleware, async (req, res, next) => {
  try {
    const { plan } = req.body; // "MONTHLY" | "YEARLY" | "PER_PROJECT"

    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

    const priceMap = {
      MONTHLY: process.env.STRIPE_MONTHLY_PRICE_ID,
      YEARLY: process.env.STRIPE_YEARLY_PRICE_ID,
      PER_PROJECT: process.env.STRIPE_PER_PROJECT_PRICE_ID,
    };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [{ price: priceMap[plan], quantity: 1 }],
      success_url: `${process.env.FRONTEND_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/pricing`,
      metadata: { userId: req.user.id, plan },
      customer_email: req.user.email,
    });

    res.json({ url: session.url });
  } catch (err) {
    next(err);
  }
});

// ── STRIPE WEBHOOK ─────────────────────────────────────────────────────
router.post(
  "/stripe-webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
    const sig = req.headers["stripe-signature"];

    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        await prisma.payment.create({
          data: {
            userId: session.metadata.userId,
            amount: session.amount_total || 0,
            currency: session.currency || "ngn",
            provider: "STRIPE",
            status: "COMPLETED",
            providerRef: session.id,
            description: `Subscription: ${session.metadata.plan}`,
          },
        });
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        await prisma.subscription.updateMany({
          where: { stripeSubId: sub.id },
          data: { status: "CANCELLED" },
        });
        break;
      }
    }

    res.json({ received: true });
  }
);

// ── CREATE PAYSTACK CHECKOUT ────────────────────────────────────────────
router.post("/paystack-webhook", express.json(), async (req, res) => {
  const crypto = require("crypto");
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest("hex");

  if (hash !== req.headers["x-paystack-signature"]) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  const { event, data } = req.body;

  if (event === "charge.success") {
    await prisma.payment.create({
      data: {
        userId: data.metadata.userId,
        amount: data.amount,
        currency: data.currency || "NGN",
        provider: "PAYSTACK",
        status: "COMPLETED",
        providerRef: data.reference,
        providerData: data,
      },
    });
  }

  res.json({ received: true });
});

// ── CREATE FLUTTERWAVE WEBHOOK ─────────────────────────────────────────
router.post("/flutterwave-webhook", express.json(), async (req, res) => {
  const crypto = require("crypto");
  const hash = crypto
    .createHmac("sha256", process.env.FLUTTERWAVE_SECRET_KEY)
    .update(JSON.stringify(req.body))
    .digest("hex");

  if (hash !== req.headers["verif-hash"]) {
    return res.status(401).json({ error: "Invalid signature" });
  }

  const { event, data } = req.body;

  if (event === "charge.completed") {
    await prisma.payment.create({
      data: {
        userId: data.meta.userId,
        amount: Math.round(data.amount * 100), // kobo
        currency: data.currency,
        provider: "FLUTTERWAVE",
        status: "COMPLETED",
        providerRef: data.id.toString(),
        providerData: data,
      },
    });
  }

  res.json({ status: "ok" });
});

module.exports = router;
