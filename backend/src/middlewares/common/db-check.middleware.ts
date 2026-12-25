import { appLogger } from "@src/configs/app-logger";
import { IS_MONGO_DB_CONNECTED } from "@src/configs/connect-mongodb";
import { HTTP_STATUS_CODES } from "@src/constants/http-status-codes";
import type { RequestHandler } from "express";

export const dbCheckMiddleware: RequestHandler = (_req, res, next) => {
    if (IS_MONGO_DB_CONNECTED === true) {
        next();
    }
    else {
        appLogger.error("DB is not connected. Route responded as service unavailable");

        res
            .sendStatus(HTTP_STATUS_CODES.SERVICE_UNAVAILABLE)
            .send("Service not available");
    }
};