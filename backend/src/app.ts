import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error";
import { apiLimiter } from "./middleware/rateLimit";
import routes from "./routes";

export const app = express();

// Behind Vercel's proxy: take the client IP from X-Forwarded-For (one hop) for the rate limits
app.set("trust proxy", 1);

app.use(helmet());
// Only the listed web origins may call the API from a browser (the phone app sends no Origin)
app.use(cors({ origin: env.CORS_ORIGIN.split(",").map((o) => o.trim()) }));
app.use(express.json({ limit: "100kb" }));

app.use("/api", apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);
