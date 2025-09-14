const nodemailer = require('nodemailer');

// Create reusable transporter object
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Email templates
const templates = {
  verification: {
    subject: 'Verify your Fallen Flora account',
    html: (code) => `
      <h1>Welcome to Fallen Flora!</h1>
      <p>Please verify your email address by entering the following 6-digit code:</p>
      <div style="background-color: #f4f7f2; padding: 15px; border-radius: 10px; margin: 20px 0; text-align: center;">
        <h2 style="font-size: 26px; letter-spacing: 5px; color: #4A5D41; margin: 0;">${code}</h2>
      </div>
      <p>This code will expire in 24 hours.</p>
    `
  },
  passwordReset: {
    subject: 'Reset your Fallen Flora password',
    html: (token) => `
      <h1>Password Reset Request</h1>
      <p>Click the link below to reset your password:</p>
      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${token}">
        Reset Password
      </a>
      <p>This link will expire in 1 hour.</p>
    `
  }
};

// Send email function
const sendEmail = async (to, template, tokenOrCode) => {
  try {
    // Check if email configuration is available
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log('Email configuration not found. Skipping email send.');
      console.log('Would have sent:', {
        to,
        template,
        tokenOrCode
      });
      return;
    }

    const mailOptions = {
      from: process.env.SMTP_USER,
      to,
      subject: templates[template].subject,
      html: templates[template].html(tokenOrCode)
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    // Don't throw error, just log it
    return null;
  }
};

module.exports = { sendEmail }; 