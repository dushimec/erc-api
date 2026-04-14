import { Router } from "express";
import { CertificationRequestController } from "../controllers/certification-request.controller";
import { CertificateController } from "../controllers/certificate.controller";
import { RecommendationController } from "../controllers/recommendation.controller";
import { verifyAccess, restrictTo, protectOptional } from "../middlewares/authMiddleware";
import { Role } from "@prisma/client";
import { validate } from "../middlewares/validate";
import {
    marriageRequestValidator,
    baptismRequestValidator,
    requestStatusValidator,
} from "../middlewares/validations/certification-request.validation";
import {
    baptismCertificateValidator,
    marriageCertificateValidator,
    membershipCertificateValidator,
} from "../middlewares/validations/certificate.validation";

const router = Router();

// Marriage Requests
router.post(
    "/marriage",
    protectOptional,
    marriageRequestValidator,
    validate,
    CertificationRequestController.createMarriageRequest
);

router.get(
    "/marriage",
    CertificationRequestController.getAllMarriageRequests
);

router.patch(
    "/marriage/:id/status",
    verifyAccess,
    restrictTo(Role.ADMIN, Role.PASTOR),
    requestStatusValidator,
    validate,
    CertificationRequestController.updateMarriageRequestStatus
);

// Baptism Requests
router.post(
    "/baptism",
    protectOptional,
    baptismRequestValidator,
    validate,
    CertificationRequestController.createBaptismRequest
);

router.get(
    "/baptism",
    CertificationRequestController.getAllBaptismRequests
);

router.patch(
    "/baptism/:id/status",
    verifyAccess,
    restrictTo(Role.ADMIN, Role.PASTOR),
    requestStatusValidator,
    validate,
    CertificationRequestController.updateBaptismRequestStatus
);

// Certificate Generation
// POST /api/v1/certificates/generate - General certificate generation
router.post(
    "/generate",
    protectOptional,
    validate,
    CertificateController.generateCertificate
);

// POST /api/v1/certificates/download/:filename - Download certificate PDF
router.get(
    "/download/:filename",
    CertificateController.downloadCertificate
);

// POST /api/v1/certificates/baptism - Generate baptism certificate
router.post(
    "/baptism-cert",
    protectOptional,
    baptismCertificateValidator,
    validate,
    CertificateController.generateBaptismCertificate
);

// POST /api/v1/certificates/marriage - Generate marriage certificate
router.post(
    "/marriage-cert",
    protectOptional,
    marriageCertificateValidator,
    validate,
    CertificateController.generateMarriageCertificate
);

// POST /api/v1/certificates/membership - Generate membership certificate
router.post(
    "/membership-cert",
    protectOptional,
    membershipCertificateValidator,
    validate,
    CertificateController.generateMembershipCertificate
);

// Recommendation Download
// GET /api/v1/certifications/recommendations/download/:filename - Download recommendation PDF
router.get(
    "/recommendations/download/:filename",
    RecommendationController.downloadRecommendation
);

export default router;
