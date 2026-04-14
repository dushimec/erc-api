import { Language } from "@prisma/client"
import nodemailer from "nodemailer";
import { logger } from "../utils/logger";
import axios from "axios";
import { maskEmail, maskConfig, isProduction } from "../utils/maskSensitiveData";

// Build V10: Dual Support (Resend API for Render / Gmail SMTP for Local)
const activeUser = process.env.EMAIL_USER || process.env.SMTP_USER || "nishimwecelie@gmail.com";
const resendKey = process.env.RESEND_API_KEY;
const emailHost = process.env.EMAIL_HOST || "smtp.gmail.com";
const emailPort = parseInt(process.env.EMAIL_PORT || "587");

// Only log email config in development, and mask sensitive data
if (!isProduction()) {
  logger.info(`Email Config: host=${emailHost}, port=${emailPort}, user=${maskEmail(activeUser)}`);
}

// 1. SMTP Transporter for Local Testing
const transporter = nodemailer.createTransport({
  host: emailHost,
  port: emailPort,
  secure: emailPort === 465, // True for 465, false for 587, 2525, etc.
  auth: {
    user: activeUser,
    pass: process.env.EMAIL_PASS || process.env.SMTP_PASS,
  },
});

const baseEmailTemplate = (content: string) => `
<div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 600px; margin: auto;">
  <div style="background: #B91C1C; color: white; padding: 15px; text-align: center; border-radius: 5px 5px 0 0;">
    <h2 style="margin: 0;">ERC Management</h2>
  </div>
  <div style="padding: 20px; color: #333; line-height: 1.6;">
    ${content}
  </div>
  <div style="text-align: center; font-size: 11px; color: #999; margin-top: 20px;">
    © ${new Date().getFullYear()} Evangelical Restoration Church
  </div>
</div>
`;

export const sendEmail = async (to: string, subject: string, html: string): Promise<boolean> => {
  try {
    // IF WE ARE ON RENDER (Resend Key exists), USE THE API BYPASS
    if (resendKey) {
      logger.info(`Sending email via Resend API to ${maskEmail(to)}`);
      await axios.post("https://api.resend.com/emails", {
        from: "ERC Church <onboarding@resend.dev>", // Default free domain for Resend
        to,
        subject,
        html
      }, {
        headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' }
      });
      return true;
    }

    // LOCAL: Use standard SMTP
    logger.info(`Sending email via SMTP to ${maskEmail(to)}`);
    await transporter.sendMail({
      from: `"ERC Church" <${activeUser}>`,
      to,
      subject,
      html,
    });
    return true;

  } catch (error: any) {
    logger.error(`Send Failed: ${error.message}`);
    // Return true for background sends to prevent server crash, but log error
    return false;
  }
};

// FULL SIGNATURES RESTORED FOR COMPILATION
export const sendVerificationEmail = async (email: string, code: string, language: Language = Language.EN, type: "signup" | "login" = "signup") => {
  const message = type === "signup"
    ? "Thank you for joining! Please use the code below to verify your email address:"
    : "Please use the code below to complete your verification:";

  return await sendEmail(email, "Verification Code", baseEmailTemplate(`<p>${message}</p><h1 style="color: #B91C1C;">${code}</h1>`));
};

export const sendWelcomeEmail = async (email: string, name: string, language: Language = Language.EN) => {
  return await sendEmail(email, "Welcome to ERC", baseEmailTemplate(`<p>Welcome ${name}!</p>`));
};

export const sendPasswordResetEmail = async (email: string, resetToken: string, language: Language = Language.EN) => {
  return await sendEmail(email, "Reset Your Password", baseEmailTemplate(`<p>Reset code: <b>${resetToken}</b></p>`));
};

export const sendPasswordResetConfirmationEmail = async (email: string, name: string, language: Language = Language.EN) => {
  return await sendEmail(email, "Password Reset Success", baseEmailTemplate(`<p>Your password has been updated.</p>`));
};

export const sendDonationReceiptEmail = async (email: string, name: string, id: string, date: string, method: string, cur: string, items: any[], total: number, lang: Language = Language.EN) => {
  return await sendEmail(email, `Receipt ${id}`, baseEmailTemplate(`<p>Total Received: ${total} ${cur}</p>`));
};

export const sendSuspensionEmail = async (email: string, name: string, lang: Language = Language.EN, r?: string, d?: Date) => {
  return await sendEmail(email, "Account Status", baseEmailTemplate(`<p>Your account is temporarily suspended.</p>`));
};

export const sendAccountRecoveryEmail = async (email: string, name: string, lang: Language = Language.EN) => {
  return await sendEmail(email, "Account Restored", baseEmailTemplate(`<p>Welcome back!</p>`));
};

export const sendFormStatusEmail = async (email: string, name: string, type: string, status: string, lang: Language = Language.EN, r?: string) => {
  return await sendEmail(email, "Update on Request", baseEmailTemplate(`<p>${type} status: ${status}</p>`));
};

export const sendPrayerResponseEmail = async (email: string, name: string, res: string, lang: Language = Language.EN) => {
  return await sendEmail(email, "Prayer Response", baseEmailTemplate(`<p>${res}</p>`));
};

// Certificate Notification Email
export const sendCertificateEmail = async (
  email: string,
  name: string,
  certificateType: string,
  certificateNumber: string,
  downloadUrl: string,
  lang: Language = Language.EN
) => {
  const subject = lang === Language.FR
    ? "Votre Certificat est Prêt"
    : "Your Certificate is Ready";

  const content = lang === Language.FR
    ? `
      <p>Cher/Chère ${name},</p>
      <p>Votre certificat de ${certificateType} a été délivré et est prêt à être téléchargé!</p>
      <p>Numéro de Certificat: <strong>${certificateNumber}</strong></p>
      <p>Cliquez sur le bouton ci-dessous pour télécharger votre certificat:</p>
      <p><a href="${downloadUrl}" style="background: #B91C1C; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Télécharger le Certificat</a></p>
      <p><em>Note: Ceci est un certificat officiel de l'église. Veuillez le conserver en lieu sûr.</em></p>
    `
    : `
      <p>Dear ${name},</p>
      <p>Your ${certificateType} certificate has been issued and is ready for download!</p>
      <p>Certificate Number: <strong>${certificateNumber}</strong></p>
      <p>Click the button below to download your certificate:</p>
      <p><a href="${downloadUrl}" style="background: #B91C1C; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Download Certificate</a></p>
      <p><em>Note: This is an official church certificate. Please keep it in a safe place.</em></p>
    `;

  return await sendEmail(email, subject, baseEmailTemplate(content));
};

// Recommendation Letter Notification Email
export const sendRecommendationEmail = async (
  email: string,
  name: string,
  recommendationType: string,
  recommendationNumber: string,
  downloadUrl: string,
  lang: Language = Language.EN
) => {
  const subject = lang === Language.FR
    ? "Votre Lettre de Recommandation est Prête"
    : "Your Recommendation Letter is Ready";

  const content = lang === Language.FR
    ? `
      <p>Cher/Chère ${name},</p>
      <p>Votre lettre de recommandation de ${recommendationType} a été délivrée et est prête à être téléchargée!</p>
      <p>Numéro de Recommandation: <strong>${recommendationNumber}</strong></p>
      <p>Cliquez sur le bouton ci-dessous pour télécharger votre lettre de recommandation:</p>
      <p><a href="${downloadUrl}" style="background: #B91C1C; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Télécharger la Lettre</a></p>
      <p><em>Note:Ceci est une lettre de recommandation officielle de l'église. Veuillez la conserver en lieu sûr.</em></p>
    `
    : `
      <p>Dear ${name},</p>
      <p>Your ${recommendationType} recommendation letter has been issued and is ready for download!</p>
      <p>Recommendation Number: <strong>${recommendationNumber}</strong></p>
      <p>Click the button below to download your recommendation letter:</p>
      <p><a href="${downloadUrl}" style="background: #B91C1C; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Download Letter</a></p>
      <p><em>Note: This is an official church recommendation letter. Please keep it in a safe place.</em></p>
    `;

  return await sendEmail(email, subject, baseEmailTemplate(content));
};
