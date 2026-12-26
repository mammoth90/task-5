import express from "express";
import { UserRepository } from "@/repositories/index.js";
import type { UserSession } from "@/types/user.session.js";
import { SESSION_LIVE } from "@/constants/index.js";
import {
  TokenVerifikationValidator,
  NewPasswordValidator,
  RegistrationValidator,
  PassRestoreByEmail,
  AuthValidator,
} from "@/middlewares/validators/index.js";
import ValidatorMiddleware from "@/middlewares/validatorMiddleware.js";

const router = express.Router();

router.get("/", function (_req, res) {
  res.render("pages/login");
});

router.get("/registration", function (_req, res) {
  res.render("pages/registration");
});

router.get(
  "/restore-password",
  ...TokenVerifikationValidator,
  ValidatorMiddleware("pages/new-pass").render,
  (req, res) => {
    const { userId, token } = req.query;
    res.render("pages/new-pass", { userId, token });
  },
);
router.post(
  "/restore-password",
  ...NewPasswordValidator,
  ValidatorMiddleware("/").redirect,
  async (req, res) => {
    const { userId, token, password } = req.body;
    const { message } = await UserRepository.restorePassword({
      userId,
      token,
      password,
    });
    (req.session ??= {}).message = message;
    return res.redirect("/");
  },
);

router.post(
  "/registration",
  ...RegistrationValidator,
  ValidatorMiddleware("pages/registration").render,
  async (req, res) => {
    const { email, name, password } = req.body;
    const { result, message } = await UserRepository.create({
      name,
      email,
      password,
    });
    if (!result) {
      return res.status(400).render("pages/registration", { message });
    }
    req.session = {
      userId: result.id,
      expiresAt: Date.now() + SESSION_LIVE,
      message,
    } satisfies UserSession;
    res.redirect("/users");
  },
);

router.get("/restore", (_req, res) => {
  res.render("pages/restore");
});

router.post(
  "/restore",
  ...PassRestoreByEmail,
  ValidatorMiddleware("pages/restore").render,
  async (req, res) => {
    const { email } = req.body;
    const { message } = await UserRepository.sendRestoreToken(email);
    return res.render("pages/restore", { message });
  },
);

router.get("/login", (_req, res) => {
  res.render("pages/login");
});
/*
router.get("/preview/verification", (_req, res) => {
  res.render("emails/verification", {
    name: "Somneone",
    link: "somelink-to-verify",
  });
});
*/
router.post(
  "/login",
  ...AuthValidator,
  ValidatorMiddleware("pages/login").render,
  async (req, res) => {
    const { email, password } = req.body;
    const { result, message } = await UserRepository.login({ email, password });
    if (!result) return res.status(401).render("pages/login", { message });
    req.session = {
      userId: result.id,
      expiresAt: Date.now() + SESSION_LIVE,
      message,
    } satisfies UserSession;
    res.redirect("/users");
  },
);

export default router;
