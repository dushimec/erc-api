import { body } from "express-validator";

export const createMemberValidator =
  [
    body("names").isString().notEmpty(),
    body("email").optional().isEmail(),
    body("phoneNumber")
      .optional()
      .isLength({ min: 10, max: 13 })
      .withMessage("Phone number must be between 10 and 13 digits")
      .isNumeric()
      .withMessage("Phone number must contain only digits"),
    body("idNumber")
      .optional()
      .isLength({ min: 16, max: 16 })
      .withMessage("ID Number must be exactly 16 digits")
      .isNumeric()
      .withMessage("ID Number must contain only digits"),
    body("district").optional().isString(),
    body("sector").optional().isString(),
    body("cell").optional().isString(),
    body("churchCell").optional().isString(),
    body("dateOfBirth").optional().isISO8601(),
    body("gender").optional().isString(),
    body("maritalStatus").optional().isString(),
    body("nationality").optional().isString(),
    body("occupation").optional().isString(),
    body("address").optional().isString(),
    body("baptismDate").optional().isISO8601(),
    body("confirmationDate").optional().isISO8601(),
    body("spiritualMaturity").optional().isString(),
    body("ministryPreferences").optional().isArray(),
  ];


export const updateMemberValidator =
  [
    body("names").isString().notEmpty(),
    body("email").optional().isEmail(),
    body("phoneNumber")
      .optional()
      .isLength({ min: 10, max: 13 })
      .withMessage("Phone number must be between 10 and 13 digits")
      .isNumeric()
      .withMessage("Phone number must contain only digits"),
    body("idNumber")
      .optional()
      .isLength({ min: 16, max: 16 })
      .withMessage("ID Number must be exactly 16 digits")
      .isNumeric()
      .withMessage("ID Number must contain only digits"),
    body("district").optional().isString(),
    body("sector").optional().isString(),
    body("cell").optional().isString(),
    body("churchCell").optional().isString(),
    body("dateOfBirth").optional().isISO8601(),
    body("gender").optional().isString(),
    body("maritalStatus").optional().isString(),
    body("nationality").optional().isString(),
    body("occupation").optional().isString(),
    body("address").optional().isString(),
    body("baptismDate").optional().isISO8601(),
    body("confirmationDate").optional().isISO8601(),
    body("spiritualMaturity").optional().isString(),
    body("ministryPreferences").optional().isArray(),
  ];
