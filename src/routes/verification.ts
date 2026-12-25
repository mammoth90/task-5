import express from "express";
import { UserRepository } from "@/repositories/index.js";
import type { UserSession } from "@/types/user.session.js";
import { SESSION_LIVE } from "@/constants/index.js";
const router = express.Router();

router.get("/", async (req, res) => {
  const { token, userId } = req.query;
  if (
    typeof token !== "string" ||
    !token ||
    typeof userId !== "string" ||
    !userId
  )
    return res.redirect("/");
  const id = Number(userId);
  if (!Number.isInteger(id) || id <= 0) {
    return res.redirect("/");
  }
  const { result, message } = await UserRepository.checkToken({
    token,
    userId: Number(userId),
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
});

export default router;
