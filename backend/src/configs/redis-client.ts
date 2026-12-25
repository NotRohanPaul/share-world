
import { REDIS_URI } from "@src/constants/env";
import Redis from "ioredis";
import { appLogger } from "./app-logger";
import { APP_TIMINGS } from "@src/constants/app-timings";

export let IS_REDIS_DB_CONNECTED = false;

const redisOptions = {
    lazyConnect: false,

    enableOfflineQueue: false,

    enableReadyCheck: true,

    maxRetriesPerRequest: 1,

    retryStrategy: (times: number): number | void | null => {
        if (times > APP_TIMINGS.REDIS_DB_SERVER.maxRetry)
            return null;

        return Math.min(
            times * APP_TIMINGS.REDIS_DB_SERVER.checkDelay,
            5e3
        );
    },
};

export const redis = new Redis(REDIS_URI, redisOptions);

export const pubClient = new Redis(REDIS_URI, redisOptions);

export const subClient = pubClient.duplicate();

const redisClients = [
    { client: redis, name: "General" },
    { client: pubClient, name: "Publisher" },
    { client: subClient, name: "Subscriber" },
];

const updateRedisConnectionStatus = (): void => {
    IS_REDIS_DB_CONNECTED = redisClients.every(
        ({ client }) => client.status === "ready"
    );
};

const registerRedisEvents = (
    client: Redis,
    name: string
): void => {
    client.on("connect", () => {
        appLogger.info(`${name} Redis client connected`);
    });

    client.on("ready", () => {
        appLogger.info(`${name} Redis client ready`);
        updateRedisConnectionStatus();
    });

    client.on("reconnecting", (delay: number) => {
        IS_REDIS_DB_CONNECTED = false;
        appLogger.warn(
            `${name} Redis client reconnecting in ${delay}ms`
        );
    });

    client.on("error", (err: Error) => {
        appLogger.error(
            err,
            `${name} Redis connection error`
        );
    });

    client.on("close", () => {
        IS_REDIS_DB_CONNECTED = false;
        appLogger.warn(`${name} Redis connection closed`);
    });

    client.on("end", () => {
        IS_REDIS_DB_CONNECTED = false;
        appLogger.warn(`${name} Redis connection ended`);
    });
};

// Register listeners immediately.
redisClients.forEach(({ client, name }) => {
    registerRedisEvents(client, name);
});

const waitClientReady = (
    client: Redis,
    name: string
): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (client.status === "ready") {
            return resolve();
        }

        if (client.status === "end") {
            return reject(
                new Error(`${name} Redis client has ended`)
            );
        }

        let settled = false;

        const cleanup = (): void => {
            clearTimeout(timeout);
            client.off("ready", onReady);
            client.off("end", onEnd);
        };

        const finish = (error?: Error): void => {
            if (settled) return;

            settled = true;
            cleanup();

            if (error) {
                reject(error);
            } else {
                resolve();
            }
        };

        const onReady = (): void => {
            appLogger.info(`${name} Redis client is ready`);
            finish();
        };

        const onEnd = (): void => {
            finish(
                new Error(`${name} Redis connection ended`)
            );
        };

        const timeout = setTimeout(() => {
            finish(
                new Error(
                    `${name} Redis connection timeout after ${APP_TIMINGS.REDIS_DB_SERVER.maxWaitTimeout / 1e3
                    } seconds`
                )
            );
        }, APP_TIMINGS.REDIS_DB_SERVER.maxWaitTimeout);

        client.once("ready", onReady);
        client.once("end", onEnd);

        // Handle a connection that became ready
        // while the event listeners were being registered.
        if ((client.status as string) === "ready") {
            finish();
        }
    });
};

export const waitForAllRedisReady = async (): Promise<void> => {
    try {
        IS_REDIS_DB_CONNECTED = false;

        appLogger.info("Waiting for Redis clients to start...");

        await Promise.all(
            redisClients.map(({ client, name }) =>
                waitClientReady(client, name)
            )
        );

        updateRedisConnectionStatus();

        appLogger.info(
            "All Redis clients are connected and ready."
        );
    } catch (err) {
        IS_REDIS_DB_CONNECTED = false;

        appLogger.error(
            err,
            "Error connecting to Redis DB"
        );

        appLogger.warn(
            "Continuing without Redis DB. Redis reconnection may have stopped after exhausting retries."
        );
    }
};
