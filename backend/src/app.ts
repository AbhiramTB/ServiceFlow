import cors from "cors";
import express from "express";
import { env } from "./config/env.ts";
import { HttpStatus } from "./constants/http-status.ts";
import { MESSAGES } from "./constants/messages.ts";
import { errorMiddleware } from "./presentation/middlewares/error.middleware.ts";
import { authRouter } from "./presentation/routes/auth.routes.ts";
import { serviceRequestRouter } from "./presentation/routes/service-request.routes.ts";
import { AppError } from "./utils/app-error.ts";

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_request, response) => {
  response.status(HttpStatus.OK).json({ status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/service-requests", serviceRequestRouter);

app.use((_request, _response, next) => {
  next(new AppError(HttpStatus.NOT_FOUND, MESSAGES.COMMON.ROUTE_NOT_FOUND));
});

app.use(errorMiddleware);
