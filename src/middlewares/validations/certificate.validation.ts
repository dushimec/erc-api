/**
 * Certificate Generation Validation Rules
 */

import { body } from "express-validator";
import { CertificateType } from "../../types";

export const generateCertificateValidator = [
  body("type")
    .isIn(Object.values(CertificateType))
    .withMessage(`Certificate type must be one of: ${Object.values(CertificateType).join(", ")}`),
];

// Baptism Certificate Validator
export const baptismCertificateValidator = [
  body("type")
    .equals(CertificateType.BAPTISM)
    .withMessage("Type must be BAPTISM for baptism certificate"),
  body("recipientName")
    .isString()
    .notEmpty()
    .withMessage("Recipient name is required"),
  body("dateOfBirth")
    .isISO8601()
    .withMessage("Valid date of birth is required"),
  body("parentsNames")
    .isString()
    .notEmpty()
    .withMessage("Parents names is required"),
  body("baptismDate")
    .isISO8601()
    .withMessage("Valid baptism date is required"),
  body("officiatingMinister")
    .isString()
    .notEmpty()
    .withMessage("Officiating minister is required"),
  body("ceremonyLocation")
    .isString()
    .notEmpty()
    .withMessage("Ceremony location is required"),
  body("placeOfBirth").optional().isString(),
  body("godparentsNames").optional().isString(),
  body("churchName").optional().isString(),
  body("churchAddress").optional().isString(),
  body("pastorName").optional().isString(),
  body("pastorTitle").optional().isString(),
  body("signatureUrl").optional().isString(),
  body("includeSeal").optional().isBoolean(),
];

// Marriage Certificate Validator
export const marriageCertificateValidator = [
  body("type")
    .equals(CertificateType.MARRIAGE)
    .withMessage("Type must be MARRIAGE for marriage certificate"),
  body("groomName")
    .isString()
    .notEmpty()
    .withMessage("Groom name is required"),
  body("brideName")
    .isString()
    .notEmpty()
    .withMessage("Bride name is required"),
  body("marriageDate")
    .isISO8601()
    .withMessage("Valid marriage date is required"),
  body("marriageLocation")
    .isString()
    .notEmpty()
    .withMessage("Marriage location is required"),
  body("witness1Name")
    .isString()
    .notEmpty()
    .withMessage("First witness name is required"),
  body("witness2Name")
    .isString()
    .notEmpty()
    .withMessage("Second witness name is required"),
  body("officiatingMinister")
    .isString()
    .notEmpty()
    .withMessage("Officiating minister is required"),
  body("groomFatherName").optional().isString(),
  body("groomMotherName").optional().isString(),
  body("brideFatherName").optional().isString(),
  body("brideMotherName").optional().isString(),
  body("witness1Phone").optional().isString(),
  body("witness2Phone").optional().isString(),
  body("churchName").optional().isString(),
  body("churchAddress").optional().isString(),
  body("pastorName").optional().isString(),
  body("pastorTitle").optional().isString(),
  body("signatureUrl").optional().isString(),
  body("includeSeal").optional().isBoolean(),
];

// Membership Certificate Validator
export const membershipCertificateValidator = [
  body("type")
    .equals(CertificateType.MEMBERSHIP)
    .withMessage("Type must be MEMBERSHIP for membership certificate"),
  body("memberName")
    .isString()
    .notEmpty()
    .withMessage("Member name is required"),
  body("membershipDate")
    .isISO8601()
    .withMessage("Valid membership date is required"),
  body("membershipType").optional().isString(),
  body("cellGroup").optional().isString(),
  body("churchName").optional().isString(),
  body("churchAddress").optional().isString(),
  body("pastorName").optional().isString(),
  body("pastorTitle").optional().isString(),
  body("signatureUrl").optional().isString(),
  body("includeSeal").optional().isBoolean(),
];