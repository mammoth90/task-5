import express from "express";
import { UserRepository } from "@/repositories/index.js";
const router = express.Router();

router.get("/", async (_req, res) => {
  const { result, message } = await UserRepository.findAll();
  res.render("pages/users", {
    users: result,
    message: message ?? res.locals.message,
  });
});

export default router;
