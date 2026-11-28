import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendPasswordResetCode(
  email: string,
  code: string
) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error("SMTP environment variables are missing.");
  }

  await transporter.sendMail({
    from: `"CampusVault" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "CampusVault - Password Reset Verification Code",

    text: `Your CampusVault password reset verification code is ${code}. It expires in 5 minutes.`,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="color: #991b1b;">CampusVault</h2>

        <p>You requested to reset your CampusVault password.</p>

        <p>Your verification code is:</p>

        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; padding: 20px; background: #f9fafb; text-align: center; border-radius: 8px;">
          ${code}
        </div>

        <p>This code expires in <strong>5 minutes</strong>.</p>

        <p style="color: #6b7280; font-size: 13px;">
          If you did not request this, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}