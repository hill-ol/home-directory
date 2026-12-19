import { ZodError } from "zod";

export type SaveResult = { ok: true } | { ok: false; error: string };

/*
 * setContent rejects in three registers: a Response from requireSession, a
 * ZodError from the schema, and a plain Error from the reference check. A
 * Server Action returns this text instead of throwing, because a thrown error
 * reaches the browser as a digest and a blank screen.
 */
export function describeSaveError(error: unknown): string {
    if (error instanceof Response) {
        return error.status === 401
            ? "Your session has expired. Sign in again."
            : `Request refused (${error.status}).`;
    }

    if (error instanceof ZodError) {
        const issue = error.issues[0];
        const where = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
        return `${where}${issue.message}`;
    }

    return error instanceof Error ? error.message : "Something went wrong.";
}

export type SaveIssue = { path: (string | number)[]; message: string };

export function saveIssues(error: unknown): SaveIssue[] {
    if (!(error instanceof ZodError)) return [];

    return error.issues.map((issue) => ({
        path: issue.path.map((part) => (typeof part === "number" ? part : String(part))),
        message: issue.message,
    }));
}
