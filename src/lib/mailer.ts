import nodemailer from "nodemailer";

export async function sendCongratsEmail(toEmail: string, name: string, role: string, tempPassword: string) {
  // You will need to add EMAIL_USER and EMAIL_PASS to your .env
  // For Gmail: use an App Password (not your normal password)
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER, // e.g. wavefresh348@gmail.com
      pass: process.env.EMAIL_PASS, // App password
    },
  });

  const roleTitle = role === "AGENT" ? "Delivery Rider" : "Market Supervisor";

  const mailOptions = {
    from: `"Fresh Wave Uganda" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `🎉 Congratulations! You've been hired as a ${roleTitle} at Fresh Wave Uganda`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
        <h1 style="color: #15803d;">Welcome to Fresh Wave Uganda!</h1>
        <p>Dear <strong>${name}</strong>,</p>
        <p>We are pleased to inform you that you have been officially hired as a <strong>${roleTitle}</strong> for Fresh Wave Uganda.</p>
        <p>Your login details are below. Please keep them safe:</p>
        <div style="background: #f0fdf4; padding: 15px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Email:</strong> ${toEmail}</p>
          <p><strong>Temporary Password:</strong> ${tempPassword}</p>
        </div>
        <p>You can log in at <a href="${process.env.NEXTAUTH_URL}/login">${process.env.NEXTAUTH_URL}/login</a></p>
        <p>Your profile information (location, photo, etc.) is managed by the Admin. If you need to update your details, please contact Fresh Wave Uganda at 0764496110.</p>
        <br />
        <p>Welcome to the team!</p>
        <p><strong>Fresh Wave Uganda Team</strong></p>
        <p style="font-size: 12px; color: #888;">WhatsApp: 0764496110 | Calls: 0745942209 | wavefresh348@gmail.com</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}