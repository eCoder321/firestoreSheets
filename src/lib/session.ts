import { SessionOptions } from "iron-session";

export interface SessionData {
  serviceAccount?: any;
  projectId?: string;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SECRET_COOKIE_PASSWORD || "complex_password_at_least_32_characters_long",
  cookieName: "firestore-manager-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};
