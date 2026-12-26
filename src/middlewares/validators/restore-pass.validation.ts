import { body, type ValidationChain } from "express-validator";

const RestorePassValidation = [
  body("userId").isString().isInt({ min: 1 }).bail().toInt(),
  body("token").isString().isHexadecimal().isLength({ min: 64, max: 64 }),
  body("password").isString().notEmpty(),
] satisfies ValidationChain[];

export default RestorePassValidation;
