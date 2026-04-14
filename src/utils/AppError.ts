import { CustomError } from "../types/customError";
import { logger } from "./logger";

export const AppError = (message: string, status = 400, action?: string, metadata?: Record<string, any>) => {
  const err: CustomError = new Error(message);
  err.status = status;
  
  // Log the error with context for debugging
  logger.error(message, {
    action: action || "app_error",
    status,
    ...metadata,
  });
  
  return err;
};

/**
 * Creates a user-friendly error message with optional translation support
 */
export const createErrorMessage = (key: string, isEnglish: boolean = true, fallbackMessage?: string): string => {
  const errorMessages: Record<string, Record<string, string>> = {
    USER_NOT_FOUND: {
      en: "User account not found. Please verify your credentials or contact support.",
      fr: "Compte utilisateur non trouvé. Veuillez vérifier vos identifiants ou contacter le support.",
    },
    INVALID_DATE: {
      en: "The date provided is invalid. Please enter a valid date in the format YYYY-MM-DD.",
      fr: "La date fournie est invalide. Veuillez entrer une date valide au format AAAA-MM-JJ.",
    },
    FUTURE_DATE: {
      en: "The date cannot be in the future. Please select a current or past date.",
      fr: "La date ne peut pas être dans le futur. Veuillez sélectionner une date actuelle ou passée.",
    },
    INVALID_FORM_TYPE: {
      en: "The requested form type is not recognized. Please check your selection and try again.",
      fr: "Le type de formulaire demandé n'est pas reconnu. Veuillez vérifier votre sélection et réessayer.",
    },
    INVALID_AMOUNT: {
      en: "The amount must be greater than zero. Please enter a valid positive number.",
      fr: "Le montant doit être supérieur à zéro. Veuillez entrer un nombre positif valide.",
    },
    EVENT_DATE_FUTURE: {
      en: "Event date must be in the future. Please select a future date for your event.",
      fr: "La date de l'événement doit être dans le futur. Veuillez sélectionner une date future pour votre événement.",
    },
    WEDDING_DATE_FUTURE: {
      en: "Wedding date must be at least 3 months in the future. Please select an appropriate date.",
      fr: "La date du mariage doit être au moins dans 3 mois. Veuillez sélectionner une date appropriée.",
    },
    AVATAR_UPLOAD_FAILED: {
      en: "Failed to upload avatar image. Please try again or use a different image.",
      fr: "Échec du téléchargement de l'image d'avatar. Veuillez réessayer ou utiliser une autre image.",
    },
  };

  const lang = isEnglish ? "en" : "fr";
  return errorMessages[key]?.[lang] || fallbackMessage || key;
};

export default AppError;
