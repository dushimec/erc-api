/**
 * Certificate Types and Interfaces
 */

// Certificate Types
export enum CertificateType {
  BAPTISM = "BAPTISM",
  MARRIAGE = "MARRIAGE",
  MEMBERSHIP = "MEMBERSHIP",
  CONFIRMATION = "CONFIRMATION",
  ATTENDANCE = "ATTENDANCE",
}

// Certificate Status
export enum CertificateStatus {
  PENDING = "PENDING",
  ISSUED = "ISSUED",
  CANCELLED = "CANCELLED",
}

// Base Certificate Data
export interface BaseCertificateData {
  certificateNumber: string;
  issuedDate: Date;
  churchName: string;
  churchAddress?: string;
  pastorName: string;
  pastorTitle?: string;
  signatureUrl?: string;
  stampUrl?: string;
  qrCode?: string;
}

// Baptism Certificate Data
export interface BaptismCertificateData extends BaseCertificateData {
  recipientName: string;
  dateOfBirth: Date;
  placeOfBirth?: string;
  parentsNames: string;
  godparentsNames?: string;
  baptismDate: Date;
  officiatingMinister: string;
  ceremonyLocation: string;
}

// Marriage Certificate Data
export interface MarriageCertificateData extends BaseCertificateData {
  groomName: string;
  groomFatherName?: string;
  groomMotherName?: string;
  brideName: string;
  brideFatherName?: string;
  brideMotherName?: string;
  marriageDate: Date;
  marriageLocation: string;
  witness1Name: string;
  witness2Name: string;
  witness1Phone?: string;
  witness2Phone?: string;
  officiatingMinister: string;
}

// Membership Certificate Data
export interface MembershipCertificateData extends BaseCertificateData {
  memberName: string;
  membershipDate: Date;
  membershipType?: string;
  cellGroup?: string;
}

// Generic Certificate Request
export interface CertificateGenerateRequest {
  type: CertificateType;
  recipientName: string;
  date: Date;
  additionalData?: Record<string, any>;
}

// Certificate Generation Options
export interface CertificateGenerationOptions {
  format?: "PDF" | "HTML" | "PNG";
  landscape?: boolean;
  printBackground?: boolean;
  quality?: "low" | "medium" | "high";
}

// API Response Types
export interface CertificateGenerationResponse {
  success: boolean;
  data?: {
    certificateNumber: string;
    filePath?: string;
    fileUrl?: string;
    downloadUrl?: string;
  };
  error?: string;
}

// Form Data Types for Frontend
export interface BaptismCertificateFormData {
  recipientName: string;
  dateOfBirth: string;
  placeOfBirth?: string;
  parentsNames: string;
  godparentsNames?: string;
  baptismDate: string;
  officiatingMinister: string;
  ceremonyLocation: string;
}

export interface MarriageCertificateFormData {
  groomName: string;
  groomFatherName?: string;
  groomMotherName?: string;
  brideName: string;
  brideFatherName?: string;
  brideMotherName?: string;
  marriageDate: string;
  marriageLocation: string;
  witness1Name: string;
  witness2Name: string;
  witness1Phone?: string;
  witness2Phone?: string;
  officiatingMinister: string;
}

export interface MembershipCertificateFormData {
  memberName: string;
  membershipDate: string;
  membershipType?: string;
  cellGroup?: string;
}