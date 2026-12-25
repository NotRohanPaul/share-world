import mongoose from "mongoose";
import { MONGO_URI } from "../constants/env";
import { appLogger } from "./app-logger";
import { APP_TIMINGS } from "@src/constants/app-timings";

export let IS_MONGO_DB_CONNECTED = false;

export const connectMongodb = async (): Promise<void> => {
    try {
        appLogger.info("Connecting to DB");
        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: APP_TIMINGS.MONGO_DB_SERVER.serverTimeout
        });

        IS_MONGO_DB_CONNECTED = true;
        appLogger.info("Connected to DB");
    }
    catch (err) {
        appLogger.error(err, "Error connecting to DB \n");
        appLogger.info("Continuing without DB");
    }
};
