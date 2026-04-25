import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import StravaProvider from "next-auth/providers/strava";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import prisma from "@/lib/prisma";
import fs from "fs";

const customAdapter = PrismaAdapter(prisma);
const originalLinkAccount = customAdapter.linkAccount;
customAdapter.linkAccount = (account: any) => {
    const { athlete, ...rest } = account;
    return originalLinkAccount!(rest as any);
};

export const authOptions: NextAuthOptions = {
    adapter: customAdapter,
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
            allowDangerousEmailAccountLinking: true,
        }),
        StravaProvider({
            clientId: process.env.STRAVA_CLIENT_ID as string,
            clientSecret: process.env.STRAVA_CLIENT_SECRET as string,
            allowDangerousEmailAccountLinking: true,
            authorization: {
                params: {
                    scope: "read,activity:read_all",
                },
            },
            profile(profile: any) {
                return {
                    id: String(profile.id),
                    name: `${profile.firstname || ""} ${profile.lastname || ""}`.trim(),
                    email: profile.email || null,
                    image: profile.profile,
                };
            },
        }),
    ],
    callbacks: {
        async session({ session, user }) {
            if (session?.user) {
                session.user.id = user.id;
            }
            return session;
        },
    },
    debug: true,
    logger: {
        error(code, metadata) {
            console.error("NEXTAUTH_ERROR:", code, metadata);
            try { fs.appendFileSync('/tmp/nextauth-error.log', JSON.stringify({ code, metadata }, null, 2) + '\n'); } catch (e) { }
        },
        debug(code, metadata) {
            try { fs.appendFileSync('/tmp/nextauth-debug.log', JSON.stringify({ code, metadata }, null, 2) + '\n'); } catch (e) { }
        }
    },
    secret: process.env.NEXTAUTH_SECRET,
};
