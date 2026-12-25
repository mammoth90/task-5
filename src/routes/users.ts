import express from "express";
import { UserRepository } from "@/repositories/index.js";
import type { User } from "@/types/user.types.js";
import formatDate from "@/utils/formatDate.js";

const isValidIds = (ids: number[]): ids is number[] => {
  return ids.length > 0 && ids.every((id) => Number.isInteger(id) && id > 0);
};

const valueToArray = (values: string | string[]): number[] => {
  return Array.isArray(values) ? values.map(Number) : [Number(values)];
};

const router = express.Router();
router.get("/", async (_req, res) => {
  const { result, message } = await UserRepository.findAll();
  const users = result.map(
    (u) =>
      ({
        ...u,
        lastLogin: formatDate(u.lastLogin),
        createdAt: formatDate(u.createdAt),
      }) satisfies User,
  );
  res.render("pages/users", {
    users,
    message: message ?? res.locals.message,
  });
});
router.post("/delete", async (req, res) => {
  const { userIds } = req.body;
  const ids = valueToArray(userIds);
  if (!isValidIds(ids)) return res.status(400).send("Invalid use IDs");
  const { message } = await UserRepository.delete(ids);
  (req.session ??= {}).message = message;
  res.status(200).redirect("/users");
});
router.post("/block", async (req, res) => {
  const { userIds } = req.body;
  const ids = valueToArray(userIds);
  if (!isValidIds(ids)) return res.status(400).send("Invalid use IDs");
  const { message } = await UserRepository.blockUsers(ids);
  (req.session ??= {}).message = message;
  res.status(200).redirect("/users");
});
router.post("/unblock", async (req, res) => {
  const { userIds } = req.body;
  const ids = valueToArray(userIds);
  if (!isValidIds(ids)) return res.status(400).send("Invalid use IDs");
  const { message } = await UserRepository.unblockUsers(ids);
  (req.session ??= {}).message = message;
  res.status(200).redirect("/users");
});
router.post("/clear", async (req, res) => {
  const { message } = await UserRepository.clear();
  (req.session ??= {}).message = message;
  res.status(200).redirect("/users");
});
router.put("/update", async (req, res) => {
  console.log(req.body);
  const { id, name, email, password, newPassword } = req.body;
  const { result, message } = await UserRepository.update({
    id: Number(id),
    name,
    password,
    newPassword,
    email,
  });
  if (!result)
    return res.status(404).render("pages/user", {
      id,
      name,
      email,
      password,
      newPassword,
      message,
    });
  res.render(`pages/user`, { ...result, message });
});
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const { result, message } = await UserRepository.findById(Number(id));
  if (!result) {
    (req.session ??= {}).message = message;
    return res.status(404).redirect("/users");
  }
  res.render("pages/user", {
    id: result.id,
    name: result.name,
    email: result.email,
    message,
  });
});

export default router;
