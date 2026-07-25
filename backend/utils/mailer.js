 const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  family: 4
});

async function sendVerificationEmail(to, code) {
  await transporter.sendMail({
    from: `"UoK Xchange" <${process.env.EMAIL_USER}>`,
    to,
    subject: 'Your UoK Xchange verification code',
    text: `Your verification code is: ${code}\n\nThis code is valid for a short time. If you didn't request this, you can ignore this email.`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #23306b;">UoK Xchange</h2>
        <p>Your verification code is:</p>
        <p style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #e8542a;">${code}</p>
        <p style="color: #666; font-size: 13px;">If you didn't request this, you can safely ignore this email.</p>
      </div>
    `
  });
}

module.exports = { sendVerificationEmail };