import { body, type ValidationChain } from "express-validator";

const RestrationValidation = [
  body("email").isString().bail().trim().isEmail(),
  body("name").isString().bail().trim().notEmpty(),
  body("password").isString().bail().notEmpty(),
] satisfies ValidationChain[];

export default RestrationValidation;
