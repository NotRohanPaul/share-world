import { authMiddleware } from "@src/middlewares/auth/auth.middleware";
import { Router } from "express";
import { authRouter } from "./auth.router";
import { friendRouter } from "./friend.router";
import { dbCheckMiddleware } from "@src/middlewares/common/db-check.middleware";

const publicRouter = Router();
publicRouter.get("/", (_req, res) => {
    res.send("Welcome to Share World");
});
publicRouter.use("/auth", dbCheckMiddleware, authRouter);

const protectedRouter = Router();
protectedRouter.use("/friend", dbCheckMiddleware, friendRouter);

const mainRouter = Router();
mainRouter.use(publicRouter);
mainRouter.use(authMiddleware, protectedRouter);

export { mainRouter };
