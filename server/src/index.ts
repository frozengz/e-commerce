import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { config } from "./config";
import { pool } from "./db/pool";
import { sendError } from "./lib/http";
import authRouter from "./routes/auth";
import profileRouter from "./routes/profile";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        // blob: нужен окну обрезки фото — выбранный файл показывается через временную blob-ссылку
        "img-src": ["'self'", "data:", "blob:"],
      },
    },
  }),
);
app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok" });
  } catch {
    res.status(503).json({ status: "database_unavailable" });
  }
});

app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);

app.use("/api", (_req, res) => {
  sendError(res, 404, "route_not_found");
});

// В продакшене сервер сам отдаёт собранный фронтенд и поддерживает SPA-роутинг
const clientDist = path.resolve(__dirname, "../../client/dist");
if (config.isProd && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const type = typeof err === "object" && err !== null && "type" in err ? err.type : undefined;

  if (type === "entity.parse.failed") {
    sendError(res, 400, "bad_json");
    return;
  }
  if (type === "entity.too.large") {
    sendError(res, 413, "file_too_large");
    return;
  }

  console.error(err);
  sendError(res, 500, "server_error");
});

const server = app.listen(config.port, () => {
  console.log(`API запущен: http://localhost:${config.port}`);
});

function shutdown(): void {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
