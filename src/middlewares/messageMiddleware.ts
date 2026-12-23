import type { RequestHandler } from "express";
const messageMiddleware: RequestHandler = (req, res, next) => {
  if (req?.session?.message) {
    res.locals.message = req.session.message;
    delete req.session.message;
  }
  next();
};

export default messageMiddleware;
