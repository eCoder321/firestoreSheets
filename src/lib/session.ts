import { SessionOptions } from "iron-session";

/**
 * The subset of fields from a Firebase Service Account JSON that we actually
 * need. We deliberately strip everything else before writing to the cookie to
 * stay well under the 4 KB browser header limit.
 */
export interface ServiceAccountCredentials {
  type: string;
  project_id: string;
  client_email: string;
  private_key: string;
}

export interface SessionData {
  serviceAccount?: ServiceAccountCredentials;
  oauthToken?: string;
  projectId?: string;
}

export const sessionOptions: SessionOptions = {
  password: process.env.SECRET_COOKIE_PASSWORD || "complex_password_at_least_32_characters_long",
  cookieName: "firestore-manager-session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};
