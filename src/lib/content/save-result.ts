import { ZodError } from "zod";
import { UnauthorizedError } from "@/lib/auth/errors";

export type Path = (string | number)[];

export type SaveIssue = { path: Path; message: string };

type SaveFailure = { ok: false; error: string; issues?: SaveIssue[] };

export type SaveResult<T extends object = object> = ({ ok: true } & T) | SaveFailure;

export async function attempt<R extends SaveResult>(run: () => Promise<R>): Promise<R | SaveFailure> {
    try {
        return await run();
    } catch (error) {
        return { ok: false, error: describeSaveError(error), issues: saveIssues(error) };
    }
}

export function describeSaveError(error: unknown): string {
    if (error instanceof UnauthorizedError) return "Your session has expired. Sign in again.";

    const [issue] = saveIssues(error);
    if (issue) {
        const where = issue.path.length > 0 ? `${issue.path.join(".")}: ` : "";
        return `${where}${issue.message}`;
    }

    return error instanceof Error ? error.message : "Something went wrong.";
}

export function saveIssues(error: unknown): SaveIssue[] {
    if (!(error instanceof ZodError)) return [];

    return error.issues.map((issue) => ({
        path: issue.path.map((part) => (typeof part === "number" ? part : String(part))),
        message: issue.message,
    }));
}
