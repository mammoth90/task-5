import pug from "pug";
import sendMail from "./mail.service.js";
export const logoId = "logo@the_dot.app";
const sendRestoreMail = (address: string, name: string, link: string) => {
  const html = pug.renderFile("views/emails/pass-restore.pug", {
    name,
    link,
    logoUrl: `cid:${logoId}`,
  });
  return sendMail(address, "Email restore password", html);
};

export default sendRestoreMail;
