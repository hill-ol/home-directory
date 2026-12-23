// npm run db:seed. Inserts missing keys, never touches existing rows.
// npm run db:seed -- --replace <key> overwrites that one row with the seed.
import { db } from "@/lib/db";
import { seed } from "@/lib/content/seed";
import { isContentKey, validateContent, type ContentKey } from "@/lib/content/schemas";

async function replace(key: string) {
    if (!(key in seed)) throw new Error(`Unknown key "${key}"`);
    await db()`
        insert into content (key, data)
        values (${key}, ${JSON.stringify(seed[key as ContentKey])}::jsonb)
        on conflict (key) do update set data = excluded.data, updated_at = now()
    `;
    console.log(`Replaced ${key}. Save anything in /studio to refresh the live site's cache.`);
}

async function main() {
    for (const key of Object.keys(seed) as ContentKey[]) {
        if (isContentKey(key)) validateContent(key, seed[key]);
    }

    const url = process.env.DATABASE_URL;
    console.log(`Seeding ${url ? new URL(url).hostname : "(DATABASE_URL unset)"}`);

    const flag = process.argv.indexOf("--replace");
    if (flag !== -1) return replace(process.argv[flag + 1] ?? "");

    // One statement, so a failed run writes nothing.
    const rows = await db()`
        with incoming as (
            select key, value as data from jsonb_each(${JSON.stringify(seed)}::jsonb)
        ),
        inserted as (
            insert into content (key, data)
            select key, data from incoming
            on conflict (key) do nothing
            returning key
        )
        select incoming.key,
               inserted.key is not null as inserted,
               content.data = incoming.data as matches
          from incoming
          left join inserted using (key)
          left join content using (key)
         order by incoming.key
    `;

    console.table(
        rows.map((row) => ({
            key: row.key,
            result: row.inserted
                ? "inserted"
                : row.matches
                  ? "exists, same as seed"
                  : "exists, differs: database wins",
        })),
    );
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
