import { Prisma, User, Asset } from "@prisma/client";
export type DbUser = User & {
  profileImage?: Asset | null;
};

// Export certificate types
export * from "./certificate.types";

declare global {
  namespace Express {
    export interface Request {
      user?: DbUser | null; // <-- allow null
      isEnglishPreferred?: boolean;
    }
  }
}

// Redundant declaration removed to allow @types/multer to work correctly



export const fileSelects = {
  id: true,
  url: true,
  type: true,
  category: true,
  userId: true,
} as const;


export const profileIncludes = {
  profileImage: true,
} satisfies Prisma.UserInclude;


type Point = {
  type: "Point";
  coordinates: [number, number];
};
