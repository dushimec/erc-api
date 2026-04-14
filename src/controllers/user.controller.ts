import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../utils/CatchAsync";
import { Role, Language, Prisma } from "@prisma/client";
import { profileIncludes } from "../types";

import { UserService } from "../services/user.service";
import { uploadToCloudinary } from "../utils/cloudinary";
import { generateAvatar } from "../utils/generateAvatar";
import { SmsService } from "../services/sms.service";
import { sendVerificationEmail } from "../config/email";
import { logger } from "../utils/logger";
import bcrypt from "bcryptjs";

export class UserController {

  static getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = await UserService.getUserByUnique(
      { id: req.user!.id },
      { include: profileIncludes }
    );



    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });

  });

  static getUser = catchAsync(async (req: Request, res: Response, next) => {
    const user = await UserService.getUserByUnique(
      { id: req.params.id },
      { include: profileIncludes }
    );



    if (!user || user.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "Account not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });

  });

  static createUser = catchAsync(async (req: Request, res: Response, next) => {
    if (req.user!.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { firstName, lastName, email, phone, password, role, avatar } = req.body;
    console.error(`[DEBUG] Create User Body Keys: ${Object.keys(req.body).join(", ")}`);
    if (avatar) {
      console.error(`[DEBUG] Avatar Field Present. Type: ${typeof avatar}`);
      if (typeof avatar === 'string') {
        console.error(`[DEBUG] Avatar Length: ${avatar.length}`);
        console.error(`[DEBUG] Avatar Start: ${avatar.substring(0, 50)}...`);
      }
    } else {
      console.error(`[DEBUG] Avatar Field is MISSING or FALSEY`);
    }

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields (firstName, lastName, email, password).",
      });
    }

    const existingUser = await UserService.getUserByUnique({ email });
    if (existingUser) {
      console.log(`[DEBUG] createUser Conflict: Email ${email} already exists. UserID: ${existingUser.id}, Deleted: ${existingUser.isDeleted}`);
      return res.status(409).json({
        success: false,
        message: "Email already in use.",
      });
    }

    if (phone) {
      const existingPhone = await UserService.getUserByUnique({ phone });
      if (existingPhone) {
        console.log(`[DEBUG] createUser Conflict: Phone ${phone} already exists. UserID: ${existingPhone.id}, Deleted: ${existingPhone.isDeleted}`);
        return res.status(409).json({
          success: false,
          message: "Phone number already in use.",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // SIMPLIFIED: Always generate avatar from initials
    const avatarSvg = await generateAvatar(`${firstName} ${lastName}`);
    const profileImageUrl = await uploadToCloudinary(avatarSvg, true);

    const userData: Prisma.UserCreateInput = {
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      role: role || Role.MEMBER,
      status: "ACTIVE",
      isVerified: true,
      isEmailVerified: true,
    };

    if (profileImageUrl) {
      userData.profileImage = {
        create: {
          url: profileImageUrl.secure_url,
          publicId: profileImageUrl.public_id,
          type: "IMAGE",
          category: "PROFILE_IMAGE"
        }
      };
    }

    const user = await UserService.createUser(userData);

    res.status(201).json({
      success: true,
      user,
      message: "User created successfully."
    });
  });

  static getUsers = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const { role, search } = req.query;

    // Handle search
    if (search) {
      const result = await UserService.searchUsers(search as string, page, pageSize);
      return res.status(200).json({
        success: true,
        users: result.users,
        pagination: {
          page,
          pageSize,
          total: result.total,
          totalPages: Math.ceil(result.total / pageSize),
        },
      });
    }

    // Handle role filter
    const where: any = { isDeleted: false };

    if (role) {
      const userRole = (role as string).toUpperCase() as Role;
      if (Object.values(Role).includes(userRole)) {
        where.role = userRole;
      }
    }

    const sortBy = (req.query.sortBy as string) || "firstName";
    const orderDir = (req.query.order as "asc" | "desc") || "asc";
    const orderBy = { [sortBy]: orderDir };

    const { users, total } = await UserService.getAllUsers(
      page,
      pageSize,
      where,
      { include: profileIncludes },
      orderBy
    );


    res.status(200).json({
      success: true,
      users,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  });


  static updateUser = catchAsync(async (req: Request, res: Response, next) => {

    if (req.user!.id !== req.params.id && req.user!.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { firstName, lastName, email, phone, language } = req.body;
    const updates: any = {};

    if (firstName) updates.firstName = firstName;
    if (lastName) updates.lastName = lastName;
    if (email) updates.email = email;
    if (phone) updates.phone = phone;
    if (language && Object.values(Language).includes(language as Language)) {
      updates.language = language;
    }

    if (email) {
      const existing = await UserService.getUser({
        email,
        NOT: { id: req.params.id },
        isDeleted: false,
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Email already in use",
        });
      }
    }

    if (phone) {
      const existing = await UserService.getUser({
        phone,
        NOT: { id: req.params.id },
        isDeleted: false,
      });
      if (existing) {
        return res.status(409).json({
          success: false,
          message: "Phone already in use",
        });
      }
    }

    const user = await UserService.updateUser(req.params.id, updates, { include: profileIncludes });



    res.status(200).json({
      success: true,
      data: user,
    });

  });

  // Avatar upload disabled - using initials instead
  // static uploadAvatar = catchAsync(async (req: Request, res: Response, next) => {

  //   if (req.user!.id !== req.params.id && req.user!.role !== "ADMIN") {
  //     return res.status(403).json({
  //       success: false,
  //       message: "Access denied",
  //     });
  //   }

  //   const { avatar } = req.body;

  //   if (!avatar) {
  //     return res.status(400).json({
  //       success: false,
  //       message: "Avatar data required",
  //     });
  //   }

  //   let imageUrl: string;
  //   let publicId: string;

  //   try {
  //     // First try to upload whatever string we got (base64 image, URL, etc)
  //     const result = await uploadToCloudinary(avatar, false);
  //     imageUrl = result.secure_url;
  //     publicId = result.public_id;
  //   } catch (uploadError) {
  //     // If upload fails, maybe it was a name string intended for generation?
  //     // Or maybe just a bad image. Let's try generation as fallback only if string is short?
  //     // Actually, if it's a long base64 that failed, generating from it will crash too.

  //     // Simple heuristic: If it's short, try generate. If long, it was a failed image upload.
  //     if (avatar.length < 100) {
  //       const svg = await generateAvatar(avatar);
  //       const result = await uploadToCloudinary(svg, true);
  //       imageUrl = result.secure_url;
  //       publicId = result.public_id;
  //     } else {
  //       throw new Error("Invalid avatar image or upload failed.");
  //     }
  //   }

  //   const user = await UserService.updateProfileImage(req.params.id, imageUrl, publicId);

  //   res.status(200).json({
  //     success: false,
  //     message: "Avatar updated successfully",
  //     avatarUrl: user.avatarUrl,
  //     profileImage: user.profileImage,
  //   });
  // });

  static resendVerificationCode = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    console.log(`[DEBUG] resendVerificationCode hit for ID: ${req.params.id}`);
    if (req.user!.id !== req.params.id && req.user!.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to perform this action",
      });
    }

    const user = await UserService.getUserByUnique({ id: req.params.id });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await sendVerificationEmail(user.email, code, user.language, "login");

    await UserService.updateUser(user.id, {
      verificationCode: parseInt(code),
      verificationCodeExpiresAt: expiresAt,
    });

    if (user.phone) {
      // Send SMS in background - don't await so we don't block the response
      SmsService.sendVerificationCodeSMS(user.phone, code, user.language)
        .catch(smsError => {
          logger.error(`Background Verification SMS failed for ${user.email}: ${smsError.message}`);
        });
    }

    res.status(200).json({
      success: true,
      message: "Verification code sent to your email and phone (if available).",
    });
  });

  static updateUserRole = catchAsync(async (req: Request, res: Response, next) => {
    if (req.user!.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { role } = req.body;
    if (!role || !Object.values(Role).includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
      });
    }

    const user = await UserService.updateUserRole(req.params.id, role);

    res.status(200).json({
      success: true,
      user,
    });
  });


  static softDeleteUser = catchAsync(async (req: Request, res: Response, next) => {

    if (req.user!.id !== req.params.id && req.user!.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const user = await UserService.getUserByUnique({ id: req.params.id });
    if (!user || user.isDeleted) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const timestamp = Date.now();
    const updates: any = {
      isDeleted: true,
      email: `deleted_${timestamp}_${user.email}`
    };

    if (user.phone) {
      updates.phone = `deleted_${timestamp}_${user.phone}`;
    }

    await UserService.updateUser(req.params.id, updates);

    res.status(200).json({
      success: true,
      message: "User account soft deleted.",
    });
  });
}