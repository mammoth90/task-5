import mailer from "@/lib/mailer.js";

const sendMail = async (to: string, subject: string, html: string) => {
  return mailer.sendMail({
    from: ` "The dot. App" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  });
};

export default sendMail;
