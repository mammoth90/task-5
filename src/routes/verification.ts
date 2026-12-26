import express from "express";
import { matchedData } from "express-validator";
import type { VerificatopData } from "@/types/user.types.js";
import { UserRepository } from "@/repositories/index.js";
import type { UserSession } from "@/types/user.session.js";
import { SESSION_LIVE } from "@/constants/index.js";
import { TokenVerifikationValidator } from "@/middlewares/validators/index.js";
import ValidatorMiddleware from "@/middlewares/validatorMiddleware.js";
const router = express.Router();

router.get(
  "/",
  ...TokenVerifikationValidator,
  ValidatorMiddleware("/").redirect,
  async (req, res) => {
    const { token, userId } = matchedData<VerificatopData>(req);
    const { result, message } = await UserRepository.checkToken({
      token,
      userId,
    });
    if (result === null) {
      (req.session ??= {}).message = message;
      return res.redirect("/");
    }
    req.session = {
      userId: result.id,
      expiresAt: Date.now() + SESSION_LIVE,
      message,
    } satisfies UserSession;
    return res.redirect("/users");
  },
);

export default router;
