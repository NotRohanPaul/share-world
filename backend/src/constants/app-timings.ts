import { IS_SECURE_ENV } from "./env";

type AppTimingsT = {
    NODE_SERVER: {
        keepAliveTimeout: number;
        headersTimeout: number;
    };
    WEB_SOCKET_SERVER: {
        pingTimeout: number;
        pingInterval: number;
    };
    MONGO_DB_SERVER: {
        serverTimeout: number;
    };
    REDIS_DB_SERVER: {
        checkDelay: number;
        maxWaitTimeout: number;
        maxRetry: number;
    };
};

const PROD_TIMINGS: AppTimingsT = {
    NODE_SERVER: {
        keepAliveTimeout: 30e3,
        headersTimeout: 35e3,
    },
    WEB_SOCKET_SERVER: {
        pingTimeout: 20e3,
        pingInterval: 25e3,
    },
    MONGO_DB_SERVER: {
        serverTimeout: 10e3
    },
    REDIS_DB_SERVER: {
        checkDelay: 1e3,
        maxWaitTimeout: 10e3,
        maxRetry: 1,
    }
};
const DEV_TIMINGS: AppTimingsT = {
    NODE_SERVER: {
        keepAliveTimeout: 10e3,
        headersTimeout: 15e3,
    },
    WEB_SOCKET_SERVER: {
        pingTimeout: 5e3,
        pingInterval: 10e3,
    },
    MONGO_DB_SERVER: {
        serverTimeout: 10e3
    },
    REDIS_DB_SERVER: {
        checkDelay: 1e3,
        maxWaitTimeout: 10e3,
        maxRetry: 1,
    }
};

export const APP_TIMINGS = IS_SECURE_ENV === true ? PROD_TIMINGS : DEV_TIMINGS;