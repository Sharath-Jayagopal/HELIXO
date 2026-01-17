// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";

import shopify from "./shopify.js";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";

import Timer from "./models/Timer.js";

import cors from "cors";
import { rateLimit } from "express-rate-limit";

const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10,
);

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();

// Limits requests from customers browsing the store
const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});

// Limits requests from the App Dashboard
const adminLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 500, // Limit each IP to 500 requests per hour
  message: "Too many settings updates from this IP.",
});

app.set("trust proxy", 1);

// Set up Shopify authentication and webhook handling
app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot(),
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers }),
);

// Adding cors to public routes
app.use("/api/public/*", cors());

app.get("/api/public/timer", publicLimiter, async (req, res) => {
  const { shop, productId } = req.query;

  try {
    const timer = await Timer.findOne({
      shop: shop,
    });

    res.status(200).json(timer);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/public/analytics", async (req, res) => {
  const { timerId, shop } = req.body;

  try {
    await Timer.updateOne(
      { _id: timerId, shop: shop },
      { $inc: { impressions: 1 } }, // Increment the impressions field by 1
    );
    res.sendStatus(200);
  } catch (error) {
    res.status(500).send("Analytics error");
  }
});

app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(express.json());

// Timer Routes
app.post("/api/timers", adminLimiter, async (req, res) => {
  const session = res.locals.shopify.session;

  const { timerName, startDate, endDate, description, color } = req.body;
  const timerData = {
    title: timerName, // Maps 'timerName' to 'title'
    startTime: startDate, // Maps 'startDate' to 'startTime'
    endTime: endDate, // Maps 'endDate' to 'endTime'
    description,
    color,
    shop: session.shop, // Force the shop name from the session
  };
  try {
    const timer = new Timer(timerData);
    await timer.save();
    res.status(201).send(timer);
  } catch (e) {
    res.status(400).send(e.message);
  }
});

app.get("/api/products/count", async (_req, res) => {
  const client = new shopify.api.clients.Graphql({
    session: res.locals.shopify.session,
  });

  const countData = await client.request(`
    query shopifyProductCount {
      productsCount {
        count
      }
    }
  `);

  res.status(200).send({ count: countData.data.productsCount.count });
});

app.post("/api/products", async (_req, res) => {
  let status = 200;
  let error = null;

  try {
    await productCreator(res.locals.shopify.session);
  } catch (e) {
    console.log(`Failed to process products/create: ${e.message}`);
    status = 500;
    error = e.message;
  }
  res.status(status).send({ success: status === 200, error });
});

app.use(shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
  return res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || ""),
    );
});

app.listen(PORT);
