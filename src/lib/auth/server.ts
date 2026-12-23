import "server-only";
import { notFound } from "next/navigation";
import { createNeonAuth } from "@neon/auth/next/server";
import { UnauthorizedError } from "@/lib/auth/errors";
import { env } from "@/lib/env";

export const auth = createNeonAuth({
    baseUrl: env("NEON_AUTH_BASE_URL"),
    cookies: { secret: env("NEON_AUTH_COOKIE_SECRET") },
});

// By id, not email: anyone can sign up with the owner's email. Unset denies everyone.
function isOwner(userId: string | null | undefined): boolean {
    const owner = process.env.AUTH_OWNER_USER_ID?.trim();
    if (!owner || !userId) return false;
    return userId === owner;
}

// The only authorization check for writes. There is no row-level security behind it.
export async function requireSession() {
    const user = await currentUser();
    if (!user) throw new UnauthorizedError();
    return user;
}

export async function currentUser() {
    const { data: session } = await auth.getSession();
    const user = session?.user;
    return user && isOwner(user.id) ? user : null;
}

// The page gate only. Writes are still checked by requireSession.
export async function studioUser() {
    const user = await currentUser();
    if (!user) notFound();
    return user;
}
