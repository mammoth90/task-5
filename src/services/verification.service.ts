import pug from "pug";
import sendMail from "./mail.service.js";

const sendVerificationMail = (address: string, name: string, link: string) => {
  const html = pug.renderFile("views/emails/verification.pug", { name, link });
  return sendMail(address, "Email verification", html);
};

export default sendVerificationMail;
