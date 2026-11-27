import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

dotenv.config();

const { authRouter, ensureAdminUser } = await import("./auth.js");
const { adminApi, publicApi } = await import("./routes.js");
const { seedDatabase } = await import("./seed.js");
const { ensureSeedMedia, seedMediaDir, uploadsDir } = await import("./seedMedia.js");
const { aiRouter } = await import("./ai/aiRoutes.js");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "5mb" }));

let dbReady = false;

app.get("/", (_request, response) => {
  response.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Business Experts API</title>
        <style>
          body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
          .card { background: #1e293b; padding: 2rem 2.5rem; border-radius: 1rem; border: 1px solid #334155; box-shadow: 0 10px 25px rgba(0,0,0,0.3); max-width: 480px; width: 100%; text-align: center; }
          h1 { margin-top: 0; color: #38bdf8; font-size: 1.5rem; }
          p { color: #94a3b8; font-size: 0.95rem; line-height: 1.5; }
          .status { display: inline-block; background: #065f46; color: #34d399; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.8rem; font-weight: 600; margin-bottom: 1.5rem; }
          .links { display: flex; flex-direction: column; gap: 0.75rem; margin-top: 1.5rem; }
          .btn { display: block; padding: 0.75rem 1rem; border-radius: 0.5rem; text-decoration: none; font-weight: 500; transition: all 0.2s; font-size: 0.9rem; }
          .btn-primary { background: #0284c7; color: white; }
          .btn-primary:hover { background: #0369a1; }
          .btn-secondary { background: #334155; color: #e2e8f0; }
          .btn-secondary:hover { background: #475569; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>Business Experts API</h1>
          <div class="status">● Backend Running</div>
          <p>This is the Express backend API server. To view the user interface or admin dashboard, use the links below:</p>
          <div class="links">
            <a class="btn btn-primary" href="http://localhost:5175" target="_blank">Open Website (Frontend) →</a>
            <a class="btn btn-secondary" href="http://localhost:5176" target="_blank">Open Admin Panel →</a>
            <a class="btn btn-secondary" href="/api/health">Check API Health (JSON)</a>
          </div>
        </div>
      </body>
    </html>
  `);
});

app.get("/health", (_request, response) => {
  response.json({ status: "healthy", service: "BusinessAI & BusinessExperts Unified Backend", version: "1.0.0" });
});

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, database: dbReady ? "connected" : "connecting" });
});

app.use("/api/media/seed", express.static(seedMediaDir));
app.use("/api/media/uploads", express.static(uploadsDir, { maxAge: "1h" }));

// Allow auth routes to always work immediately with full priority
app.use("/api/auth", authRouter);
app.use("/auth", authRouter);

// Mount AI Engine & BusinessAI Compatibility Routes (runs independent of MongoDB ready-state)
app.use("/ai-api", aiRouter);
app.use("/api/ai", aiRouter);
app.use("/api", aiRouter);
app.use("/", aiRouter);

app.use("/api", (request, response, next) => {
  if (!dbReady && !request.path.startsWith("/media") && !request.path.startsWith("/auth")) {
    response.status(503).json({ ok: false, error: "Database is not connected yet. Try again shortly." });
    return;
  }
  next();
});

app.use("/api/admin", adminApi);
app.use("/api", publicApi);

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ ok: false, error: "Internal server error." });
});

async function start() {
  ensureSeedMedia();

  app.listen(port, () => {
    console.log(`Business Experts Unified API running on http://localhost:${port}`);
  });

  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/business_experts";
  mongoose
    .connect(uri, { serverSelectionTimeoutMS: 4000 })
    .then(async () => {
      dbReady = true;
      await seedDatabase();
      await ensureAdminUser();
      console.log("MongoDB connected and seeded.");
    })
    .catch((error) => {
      console.warn(`MongoDB not active: ${error.message}. AI engine and mock data active.`);
    });
}

start();
