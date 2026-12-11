import { auth } from "@/lib/auth/server";

/*
 * Only the endpoints the sign-in page uses. Everything else, sign-up
 * included, 404s here. Sign-up must still be disabled on the Neon branch,
 * since the upstream can be called directly.
 */
const ALLOWED = new Set([
    "GET get-session",
    "POST sign-in/email",
    "POST sign-out",
]);

type Context = { params: Promise<{ path: string[] }> };

const upstream = auth.handler();

async function handle(request: Request, context: Context): Promise<Response> {
    const path = (await context.params).path.join("/");

    if (!ALLOWED.has(`${request.method} ${path}`)) {
        return new Response(null, {
            status: 404,
            headers: { "Cache-Control": "no-store" },
        });
    }

    const response = await upstream[request.method as "GET" | "POST"](request, context);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
}

export { handle as GET, handle as POST };
