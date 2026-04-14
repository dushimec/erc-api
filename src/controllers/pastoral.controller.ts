import { Request, Response } from "express";
import { catchAsync } from "../utils/CatchAsync";
import { matchedData } from "express-validator";
import { PastoralService } from "../services/pastoral.service";
import { RequestStatus } from "@prisma/client";

export class PastoralController {
    // Prayer Requests
    static createPrayerRequest = catchAsync(async (req: Request, res: Response) => {
        const data = matchedData(req) as any;

        // Build prayer request data based on whether user is authenticated
        const prayerRequestData: any = {
            request: data.request,
            isPrivate: data.isPrivate || false,
        };

        if (req.user) {
            // Authenticated user
            prayerRequestData.member = { connect: { id: req.user.id } };
        } else {
            // Guest user
            prayerRequestData.requesterName = data.requesterName;
            prayerRequestData.requesterEmail = data.requesterEmail;
        }

        const result = await PastoralService.createPrayerRequest(prayerRequestData);
        res.status(201).json({ success: true, data: result });
    });

    static getAllPrayerRequests = catchAsync(async (req: Request, res: Response) => {
        const { page = 1, limit = 10, memberId, responded } = req.query;
        const where: any = {};
        if (memberId) where.memberId = memberId;
        if (responded !== undefined) where.responded = responded === "true";

        const { data, total } = await PastoralService.getAllPrayerRequests(
            Number(page),
            Number(limit),
            where
        );

        res.status(200).json({
            success: true,
            data,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / Number(limit)),
            },
        });
    });

    static getPrayerRequestById = catchAsync(async (req: Request, res: Response) => {
        const { id } = req.params;
        const result = await PastoralService.getPrayerRequestById(id);
        if (!result) return res.status(404).json({ success: false, message: "Prayer request not found" });
        res.status(200).json({ success: true, data: result });
    });

    static respondToPrayerRequest = catchAsync(async (req: Request, res: Response) => {
        const { id } = req.params;
        const { response } = matchedData(req);
        const result = await PastoralService.respondToPrayerRequest(id, req.user!.id, response);

        // Fetch the updated request to get member details
        const prayerRequest = await PastoralService.getPrayerRequestById(id);

        if (prayerRequest && prayerRequest.member && prayerRequest.member.email) {
            const memberEmail = prayerRequest.member.email;
            const memberName = prayerRequest.member.firstName || 'Member';
            const memberLanguage = prayerRequest.member.language;

            await import("../config/email").then(({ sendPrayerResponseEmail }) =>
                sendPrayerResponseEmail(
                    memberEmail,
                    memberName,
                    response,
                    memberLanguage
                )
            );
        }

        res.status(200).json({ success: true, data: result });
    });

    // Counseling Appointments
    static createCounselingAppointment = catchAsync(async (req: Request, res: Response) => {
        const data = matchedData(req) as any;

        // Build appointment data based on whether user is authenticated
        const appointmentData: any = {
            purpose: data.purpose || data.reason,
            duration: Number(data.duration) || 60,
            date: new Date(data.date || data.preferredDate),
        };

        if (req.user) {
            // Authenticated user
            appointmentData.member = { connect: { id: req.user.id } };
        } else {
            // Guest user
            appointmentData.requesterName = data.requesterName;
            appointmentData.requesterEmail = data.requesterEmail;
            appointmentData.requesterPhone = data.requesterPhone;
        }

        // Add pastor if provided
        if (data.pastorId) {
            appointmentData.pastor = { connect: { id: data.pastorId } };
        }

        const result = await PastoralService.createCounselingAppointment(appointmentData);
        res.status(201).json({ success: true, data: result });
    });

    static getAllCounselingAppointments = catchAsync(async (req: Request, res: Response) => {
        const { page = 1, limit = 10, memberId, pastorId, status } = req.query;
        const where: any = {};
        if (memberId) where.memberId = memberId;
        if (pastorId) where.pastorId = pastorId;
        if (status) where.status = status as RequestStatus;

        const { data, total } = await PastoralService.getAllCounselingAppointments(
            Number(page),
            Number(limit),
            where
        );

        res.status(200).json({
            success: true,
            data,
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / Number(limit)),
            },
        });
    });

    static updateCounselingStatus = catchAsync(async (req: Request, res: Response) => {
        const { id } = req.params;
        const { status, notes } = matchedData(req);
        const result = await PastoralService.updateCounselingStatus(id, status, notes);

        // Fetch appointment details for email
        const appointment = await PastoralService.getCounselingAppointmentById(id);

        if (appointment && appointment.member && appointment.member.email) {
            const memberEmail = appointment.member.email;
            const memberName = appointment.member.firstName || 'Member';
            const memberLanguage = appointment.member.language;

            await import("../config/email").then(({ sendFormStatusEmail }) =>
                sendFormStatusEmail(
                    memberEmail,
                    memberName,
                    'Counseling Appointment', // formType
                    status,
                    memberLanguage,
                    notes
                )
            );
        }

        res.status(200).json({ success: true, data: result });
    });
}
