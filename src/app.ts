import express from "express";
import cookieSession from "cookie-session";
import mainRouter from "./routes/main.js";
import usersRouter from "./routes/users.js";
import authMiddleware from "./middlewares/authMiddleware.js";
import messageMiddleware from "./middlewares/messageMiddleware.js";
import methodOverridde from "method-override";
import VerificationRouter from "./routes/verification.js";

const app = express();

app.set("view engine", "pug");

app.use(express.urlencoded({ extended: false }));
app.use(methodOverridde("_method"));
app.use(express.static("public"));

const secret = process.env.SESSION_SECRET;
if (!secret) throw new Error("SESSION_SECRET is required");

app.use(
  cookieSession({
    name: "session",
    keys: [secret],
    maxAge: 30 * 60 * 1000,
  }),
);
app.use(messageMiddleware);
app.use("/", mainRouter);
app.use("/users", authMiddleware, usersRouter);
app.use("/verification", VerificationRouter);
app.use((_req, res) => {
  res.redirect("/");
});

export default app;
