import express from "express";
import cors from "cors";
import emailRoutes from "./routes/email.routes";
import healthRoutes from "./routes/health.routes";
import draftRoutes from "./routes/draft.routes";
import { errorHandler } from "./utils/errorHandler";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "parse-mailing", version: "2.0.0" });
});

app.use("/health", healthRoutes);
app.use("/emails", emailRoutes);
app.use("/drafts", draftRoutes);

app.use(errorHandler);

export default app;
