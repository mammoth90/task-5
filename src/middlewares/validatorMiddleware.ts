import type { ServiceMessage } from "@/types/service.message.js";
import type { RequestHandler } from "express";
import { validationResult } from "express-validator";
import { SYSTEM_MESSAGES } from "@/constants/index.js";

const message = {
  status: "warning",
  text: SYSTEM_MESSAGES.invalidData,
} satisfies ServiceMessage;
type Action = "render" | "redirect";
const validator =
  (handler: RequestHandler): RequestHandler =>
  (req, res, next) =>
    validationResult(req).isEmpty() ? next() : handler(req, res, next);

const ValidatorMiddleware = (
  target: string,
): Record<Action, RequestHandler> => ({
  render: validator((_req, res) => res.status(400).render(target, { message })),
  redirect: validator((req, res) => {
    (req.session ??= {}).message = message;
    res.redirect(303, target);
  }),
});

export default ValidatorMiddleware;
