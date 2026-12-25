import pug from "pug";
import sendMail from "./mail.service.js";
export const logoId = "logo@the_dot.app";
const sendVerificationMail = (address: string, name: string, link: string) => {
  const html = pug.renderFile("views/emails/verification.pug", {
    name,
    link,
    logoUrl: `cid:${logoId}`,
  });
  return sendMail(address, "Email verification", html);
};

export default sendVerificationMail;
