import { Language } from "@prisma/client";
import client from "../config/sms";
import { logger } from "../utils/logger";
import { maskPhone } from "../utils/maskSensitiveData";

export interface Recipient {
  phone: string;
  name: string;
}

export class SmsService {
  static async sendSmsViaPindo(
    phone: string,
    message: string
  ): Promise<boolean> {
    console.log("Pindo SMS disabled");
    return true;
  }

  static sendVerificationCodeSMS = async (
    phone: string,
    verificationCode: string,
    language: Language = Language.EN
  ) => {

    try {
      const message =
        language === Language.FR
          ? `CoRoute: Votre code de vérification est: ${verificationCode}. Ce code expirera dans 24 heures.`
          : `CoRoute: Your verification code is: ${verificationCode}. This code will expire in 24 hours.`;

      await client.messages.create({
        body: message,
        to: phone,
        from: process.env.TWILIO_PHONE_NUMBER as string,
      });

      logger.info(`Verification SMS sent to ${maskPhone(phone)}`);
    } catch (error) {
      logger.error("Error sending verification SMS:", error);
      throw error;
    }
  };
}
