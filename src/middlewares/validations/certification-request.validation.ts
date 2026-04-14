import { body } from "express-validator";
import { RequestStatus } from "@prisma/client";
import { logger } from "../../utils/logger";
import { createErrorMessage } from "../../utils/AppError";

export const marriageRequestValidator = [
    body("brideNationalId")
        .isLength({ min: 16, max: 16 })
        .withMessage("Bride National ID must be exactly 16 digits")
        .isNumeric()
        .withMessage("Bride National ID must contain only digits"),
    body("groomNationalId")
        .isLength({ min: 16, max: 16 })
        .withMessage("Groom National ID must be exactly 16 digits")
        .isNumeric()
        .withMessage("Groom National ID must contain only digits"),
    body("requesterNationalId")
        .optional()
        .isLength({ min: 16, max: 16 })
        .withMessage("Requester National ID must be exactly 16 digits")
        .isNumeric()
        .withMessage("Requester National ID must contain only digits"),
    body("brideId").optional().isString(),
    body("groomId").optional().isString(),
    body("requesterId").optional().isString(),
    body("brideName")
        .isString()
        .notEmpty()

        .withMessage("Bride name is required"),
    body("bridePhone")
        .isLength({ min: 10, max: 13 })
        .withMessage("Bride phone must be between 10 and 13 digits")
        .isNumeric()
        .withMessage("Bride phone must contain only digits"),
    body("brideEmail")
        .optional()
        .isEmail()
        .withMessage("Valid bride email is required"),
    body("groomName")
        .isString()
        .notEmpty()
        .withMessage("Groom name is required"),
    body("groomPhone")
        .isLength({ min: 10, max: 13 })
        .withMessage("Groom phone must be between 10 and 13 digits")
        .isNumeric()
        .withMessage("Groom phone must contain only digits"),
    body("groomEmail")
        .optional()
        .isEmail()
        .withMessage("Valid groom email is required"),
    body("requesterName")
        .optional()
        .isString(),
    body("requesterPhone")
        .optional()
        .isLength({ min: 10, max: 13 })
        .withMessage("Requester phone must be between 10 and 13 digits")
        .isNumeric()
        .withMessage("Requester phone must contain only digits"),
    body("requesterEmail")
        .isEmail()
        .withMessage("Valid requester email is required for notification"),
    body("weddingDate")
        .isISO8601()
        .withMessage("Valid wedding date is required")
        .custom((value) => {
            if (new Date(value) < new Date()) {
                logger.warn("Wedding date must be in the future", { action: "wedding_date_validation", providedDate: value });
                throw new Error(createErrorMessage("WEDDING_DATE_FUTURE"));
            }
            return true;
        }),
    body("location")
        .optional()
        .isString()
        .withMessage("Location must be a string"),
    body("witness1Name")
        .isString()
        .notEmpty()
        .withMessage("Witness 1 name is required"),
    body("witness1Phone")
        .isLength({ min: 10, max: 13 })
        .withMessage("Witness 1 phone must be between 10 and 13 digits")
        .isNumeric()
        .withMessage("Witness 1 phone must contain only digits"),
    body("witness2Name")
        .isString()
        .notEmpty()
        .withMessage("Witness 2 name is required"),
    body("witness2Phone")
        .isLength({ min: 10, max: 13 })
        .withMessage("Witness 2 phone must be between 10 and 13 digits")
        .isNumeric()
        .withMessage("Witness 2 phone must contain only digits"),
];

export const baptismRequestValidator = [
    body("childName")
        .isString()
        .notEmpty()
        .withMessage("Child name is required"),
    body("dateOfBirth")
        .isISO8601()
        .withMessage("Valid date of birth is required"),
    body("requesterName")
        .optional()
        .isString(),
    body("requesterPhone")
        .optional()
        .isLength({ min: 10, max: 13 })
        .withMessage("Requester phone must be between 10 and 13 digits")
        .isNumeric()
        .withMessage("Requester phone must contain only digits"),
    body("requesterEmail")
        .isEmail()
        .withMessage("Valid requester email is required for notification"),
    body("requesterId")
        .optional()
        .isString(),
];

export const requestStatusValidator = [
    body("status")
        .isIn(Object.values(RequestStatus))
        .withMessage(`Status must be one of: ${Object.values(RequestStatus).join(", ")}`),
    body("scheduledDate")
        .optional()
        .isISO8601()
        .withMessage("Scheduled date must be a valid ISO8601 date"),
    // Certificate generation options (optional)
    body("generateCertificate")
        .optional()
        .isBoolean()
        .withMessage("generateCertificate must be a boolean"),
    body("pastorName")
        .optional()
        .isString()
        .withMessage("Pastor name must be a string"),
    body("pastorTitle")
        .optional()
        .isString()
        .withMessage("Pastor title must be a string"),
    body("signatureUrl")
        .optional()
        .isString()
        .withMessage("Signature URL must be a string"),
];
