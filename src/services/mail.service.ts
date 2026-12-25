import mailer from "@/lib/mailer.js";
import { logoId } from "./verification.service.js";
const sendMail = async (to: string, subject: string, html: string) => {
  return mailer.sendMail({
    from: ` "The dot. App" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
    attachments: [
      {
        filename: "the_dot.png",
        path: "public/images/the_dot_footer.png",
        cid: logoId,
      },
    ],
  });
};

export default sendMail;
