import "dotenv/config";
import { prisma } from "../src/config/prisma.js";
import { deriveProductSearchFields } from "../src/utils/product-search-fields.js";

const backfillSelect = {
  id: true,
  nameAr: true,
  nameEn: true,
  brand: true,
  searchKeywords: true,
  searchNameArNormalized: true,
  searchNameEnNormalized: true,
  searchText: true,
  updatedAt: true,
} as const;

interface IBackfillRow {
  readonly id: string;
  readonly nameAr: string;
  readonly nameEn: string | null;
  readonly brand: string | null;
  readonly searchKeywords: string | null;
  readonly searchNameArNormalized: string;
  readonly searchNameEnNormalized: string | null;
  readonly searchText: string | null;
  readonly updatedAt: Date;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const allowedArgs = new Set(["--apply"]);
  const unknownArg = args.find((arg) => !allowedArgs.has(arg));

  if (unknownArg) {
    throw new Error(`Unknown argument: ${unknownArg}`);
  }

  const apply = args.includes("--apply");
  const mode = apply ? "apply" : "dry-run";

  const rows = (await prisma.product.findMany({
    where: { searchText: null },
    select: backfillSelect,
    orderBy: { createdAt: "asc" },
  })) as IBackfillRow[];

  console.log(
    JSON.stringify({
      mode,
      matched: rows.length,
      representativeSampleSize: Math.min(rows.length, 5),
      writeCallsPlanned: apply ? rows.length : 0,
    }),
  );

  for (const row of rows.slice(0, 5)) {
    console.log(
      JSON.stringify({
        id: row.id,
        before: {
          searchNameArNormalized: row.searchNameArNormalized,
          searchNameEnNormalized: row.searchNameEnNormalized,
          searchText: row.searchText,
          updatedAt: row.updatedAt.toISOString(),
        },
        after: deriveProductSearchFields(row),
      }),
    );
  }

  if (!apply) {
    const reread = (await prisma.product.findMany({
      where: { searchText: null },
      select: backfillSelect,
      orderBy: { createdAt: "asc" },
    })) as IBackfillRow[];

    const unchanged = JSON.stringify(reread) === JSON.stringify(rows);
    console.log(JSON.stringify({ mode, dryRunUnchanged: unchanged }));

    if (!unchanged) {
      throw new Error("Dry-run snapshot changed; investigate before apply");
    }
    return;
  }

  for (const row of rows) {
    await prisma.product.update({
      where: { id: row.id },
      data: deriveProductSearchFields(row),
    });
  }

  const remaining = await prisma.product.count({ where: { searchText: null } });
  console.log(JSON.stringify({ mode, affected: rows.length, remaining }));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
