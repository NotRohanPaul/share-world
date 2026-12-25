import { createAdapter } from "@socket.io/redis-adapter";
import { IS_REDIS_DB_CONNECTED, pubClient, subClient } from "@src/configs/redis-client";
import { APP_ORIGIN, IS_SECURE_ENV } from "@src/constants/env";
import { APP_TIMINGS } from "@src/constants/app-timings";
import type { Server as ServerType } from "node:http";
import { Server } from "socket.io";
import {
    shareToFriendNamespace,
    shareViaIdNamespace
} from "./namespaces";
import { appLogger } from "@src/configs/app-logger";

export function initializeSocket(server: ServerType): void {
    appLogger.info("Starting Web Socket Server...");

    const io = new Server(server, {
        path: "/socket/v1",
        pingTimeout: APP_TIMINGS.WEB_SOCKET_SERVER.pingTimeout,
        pingInterval: APP_TIMINGS.WEB_SOCKET_SERVER.pingInterval,
        cors: {
            origin: IS_SECURE_ENV ? APP_ORIGIN : true,
            methods: ["GET", "POST"],
            credentials: true,
        },
    });

    if (IS_REDIS_DB_CONNECTED === true) {
        io.adapter(createAdapter(pubClient, subClient));
    }
    shareViaIdNamespace(io);
    shareToFriendNamespace(io);
}
