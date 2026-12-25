import express from "express";
import { UserRepository } from "@/repositories/index.js";
import type { UserSession } from "@/types/user.session.js";
import { SESSION_LIVE } from "@/constants/index.js";
import { link } from "node:fs";

const router = express.Router();

router.get("/", function (_req, res) {
  res.render("pages/login");
});

router.get("/registration", function (_req, res) {
  res.render("pages/registration");
});

router.post("/registration", async (req, res) => {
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
});

router.get("/restore", function (_req, res) {
  res.render("pages/restore");
});

router.get("/login", (_req, res) => {
  res.render("pages/login");
});

router.get("/preview/verification", (_req, res) => {
  res.render("emails/verification", {
    name: "Somneone",
    link: "somelink-to-verify",
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const { result, message } = await UserRepository.login({ email, password });
  if (!result) return res.status(401).render("pages/login", { message });
  req.session = {
    userId: result.id,
    expiresAt: Date.now() + SESSION_LIVE,
    message,
  } satisfies UserSession;
  res.redirect("/users");
});

export default router;
