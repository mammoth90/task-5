import { UserRepository } from "@/repositories/index.js";
import type { ServiceMessage } from "@/types/service.message.js";
import type { RequestHandler } from "express";

const authMiddleware: RequestHandler = async (req, res, next) => {
  const { userId, expiresAt } = req.session ?? {};
  if (
    typeof userId !== "number" ||
    typeof expiresAt !== "number" ||
    expiresAt <= Date.now()
  ) {
    req.session = null;
    return res.redirect("/login");
  }

  const { result: user } = await UserRepository.findById(userId);
  if (!user || user.status === "blocked") {
    req.session = null;
    (req.session ??= {}).message = {
      status: "danger",
      text: `${user?.name} is blocked`,
    } satisfies ServiceMessage;
    return res.redirect("/login");
  }
  res.locals.user = {
    id: user.id,
    name: user.name,
    email: user.email,
  };

  next();
};

export default authMiddleware;
