// npm run db:seed. Inserts missing keys, never touches existing rows.
import { db } from "@/lib/db";
import { seed, type ContentKey } from "@/lib/content-seed";
import { hasSchema, validateContent } from "@/lib/schemas";

async function main() {
    for (const key of Object.keys(seed) as ContentKey[]) {
        if (hasSchema(key)) validateContent(key, seed[key]);
    }

    const url = process.env.DATABASE_URL;
    console.log(`Seeding ${url ? new URL(url).hostname : "(DATABASE_URL unset)"}`);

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
