import { body, type ValidationChain } from "express-validator";

const updateUserValidation = [
  body("id").isString().isInt({ min: 1 }).bail().toInt(),
  body("name").isString().trim().notEmpty(),
  body("password").isString().isLength({ min: 1 }),
  body("newPassword")
    .customSanitizer((v) => (v === "" ? undefined : v))
    .optional()
    .isString()
    .notEmpty(),
  body("email").isString().bail().trim().isEmail(),
] satisfies ValidationChain[];

export default updateUserValidation;
