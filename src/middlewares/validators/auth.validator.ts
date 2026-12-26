import { body, type ValidationChain } from "express-validator";

const loginValidation = [
  body("email").isString().bail().trim().isEmail(),
  body("password").isString().bail().notEmpty(),
] satisfies ValidationChain[];

export default loginValidation;
