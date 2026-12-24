import "server-only";
import bio from "@/content/bio.json";
import contact from "@/content/contact.json";
import coursework from "@/content/coursework.json";
import orgs from "@/content/orgs.json";
import pages from "@/content/pages.json";
import projects from "@/content/projects.json";
import readme from "@/content/readme.json";
import research from "@/content/research.json";
import stack from "@/content/stack.json";
import stamps from "@/content/stamps.json";
import { CONTENT_KEYS, validateContent, type ContentKey, type ContentMap } from "@/lib/content/schemas";

const files = { bio, contact, coursework, orgs, pages, projects, readme, research, stack, stamps } satisfies Record<ContentKey, unknown>;

// Parsed at build, so an edit that breaks a schema fails the build.
export const content = Object.fromEntries(
    CONTENT_KEYS.map((key) => [key, validateContent(key, files[key])]),
) as ContentMap;
