import nodemailer from 'nodemailer';
import config from '../config/env.js';

const transporter = nodemailer.createTransport({
  host: config.email.host || 'smtp.ethereal.email',
  port: config.email.port || 587,
  secure: false,
  auth: {
    user: config.email.user || 'test@ethereal.email',
    pass: config.email.pass || 'testpassword',
  },
});

export const emailService = {
  async sendWelcomeEmail(email, businessName) {
    if (!config.email.host) {
      console.log('Email not configured, skipping welcome email');
      return { sent: false, reason: 'Email not configured' };
    }

    try {
      const info = await transporter.sendMail({
        from: '"One-Click Business Builder" <noreply@oneclickbusiness.com>',
        to: email,
        subject: `Welcome to One-Click Business Builder, ${businessName}!`,
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
              .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🎉 Welcome to One-Click Business Builder!</h1>
              </div>
              <div class="content">
                <h2>Congratulations, ${businessName}!</h2>
                <p>Your business website is now live and ready to attract customers.</p>
                <p>Here's what you can do:</p>
                <ul>
                  <li>📱 Manage your services and pricing</li>
                  <li>📊 Track visitor analytics</li>
                  <li>💬 Accept bookings via WhatsApp</li>
                  <li>🚀 Upgrade to Pro for advanced features</li>
                </ul>
                <a href="${config.frontendUrl}/dashboard" class="button">Go to Dashboard</a>
              </div>
              <div class="footer">
                <p>© 2024 One-Click Business Builder. All rights reserved.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      });

      return { sent: true, messageId: info.messageId };
    } catch (error) {
      console.error('Failed to send welcome email:', error);
      return { sent: false, error: error.message };
    }
  },

  async sendPasswordResetEmail(email, resetLink) {
    if (!config.email.host) {
      console.log('Email not configured, skipping password reset email');
      return { sent: false, reason: 'Email not configured' };
    }

    try {
      const info = await transporter.sendMail({
        from: '"One-Click Business Builder" <noreply@oneclickbusiness.com>',
        to: email,
        subject: 'Reset Your Password',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🔐 Password Reset</h1>
              </div>
              <div class="content">
                <p>You requested a password reset. Click the button below to reset your password:</p>
                <a href="${resetLink}" class="button">Reset Password</a>
                <p style="margin-top: 20px; color: #6b7280;">This link expires in 1 hour.</p>
                <p>If you didn't request this, please ignore this email.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      });

      return { sent: true, messageId: info.messageId };
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      return { sent: false, error: error.message };
    }
  },

  async sendBookingNotification(businessEmail, customerDetails, serviceDetails) {
    if (!config.email.host) {
      return { sent: false, reason: 'Email not configured' };
    }

    try {
      const info = await transporter.sendMail({
        from: '"One-Click Business Builder" <noreply@oneclickbusiness.com>',
        to: businessEmail,
        subject: 'New Booking Request via WhatsApp',
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .content { background: #f9fafb; padding: 30px; border-radius: 10px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="content">
                <h2>📩 New Booking Request</h2>
                <p><strong>Service:</strong> ${serviceDetails.name}</p>
                <p><strong>Customer:</strong> ${customerDetails.name || 'Not provided'}</p>
                <p><strong>Message:</strong> ${customerDetails.message || 'I want to book this service'}</p>
                <p><strong>Price:</strong> ₹${serviceDetails.price}</p>
                <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
                <p>Respond to the customer on WhatsApp to confirm the booking.</p>
              </div>
            </div>
          </body>
          </html>
        `,
      });

      return { sent: true, messageId: info.messageId };
    } catch (error) {
      console.error('Failed to send booking notification:', error);
      return { sent: false, error: error.message };
    }
  },
};

export default emailService;
