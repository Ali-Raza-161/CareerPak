import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { connectDb } from "./db";
import { sanitize } from "./utils";
import { authRouter } from "./routes/auth";
import { jobsRouter } from "./routes/jobs";
import { companiesRouter } from "./routes/companies";
import { meRouter } from "./routes/me";
import { employerRouter } from "./routes/employer";
import { adminRouter } from "./routes/admin";
import { reportsRouter, announcementsPublicRouter } from "./routes/public";

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json({ limit: "200kb" }));
app.use((req, _res, next) => {
  sanitize(req.body);
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "careerpak-api", phase: 4 });
});

app.use("/api/auth", authRouter);
app.use("/api/jobs", jobsRouter);
app.use("/api/companies", companiesRouter);
app.use("/api/me", meRouter);
app.use("/api/employer", employerRouter);
app.use("/api/admin", adminRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/announcements", announcementsPublicRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found." });
});

connectDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[CareerPak] API listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("[CareerPak] Failed to start API", err);
    process.exit(1);
  });
