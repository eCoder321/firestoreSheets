import NextAuth, { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          // We must request cloud-platform scope to fetch projects and datastore scope for native Firestore operations
          scope: "openid email profile https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/datastore",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Upon initial sign in, attach the raw Google Access Token to the JWT payload
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      // Expose the raw access token so the client UI can use it to fetch projects,
      // and eventually pass it securely to our iron-session backend state.
      (session as any).accessToken = token.accessToken;
      return session;
    },
  },
  pages: {
    signIn: "/", // fallback if there's an error
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
