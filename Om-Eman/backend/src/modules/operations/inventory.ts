import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { ConflictError, NotFoundError } from "../../shared/errors.js";
import type { IMovementInput } from "./validation.js";

interface IBalance {
  mainKg: Prisma.Decimal;
  mainRate: Prisma.Decimal;
  branchKg: Prisma.Decimal;
  branchRate: Prisma.Decimal;
}

export async function readInventory(month: string) {
  const start = `${month}-01`;
  const [products, movements] = await prisma.$transaction([
    prisma.$queryRaw`SELECT p.id, p."nameAr", p."nameEn", b."productId" IS NOT NULL AS tracked,
      coalesce(b."mainKg",0)::text AS "mainKg", coalesce(b."branchKg",0)::text AS "branchKg",
      coalesce(b."mainRate",0)::text AS "mainRate", coalesce(b."branchRate",0)::text AS "branchRate",
      round(coalesce(b."mainRate"*greatest(b."mainKg",0)+b."branchRate"*b."branchKg",0),4)::text AS valuation,
      EXISTS (SELECT 1 FROM "ProductPackage" pp WHERE pp."productId"=p.id AND pp."sizeUnit" NOT IN ('KG','G')) AS "hasNonWeight"
      FROM "Product" p LEFT JOIN "StockBalance" b ON b."productId"=p.id
      WHERE p."productType"='FINISHED' OR b."productId" IS NOT NULL ORDER BY p."nameAr",p.id`,
    prisma.$queryRaw`SELECT m.id, m."productId", m."productName", m.kind, m."mainDelta"::text, m."branchDelta"::text,
      m.cost::text, m.proceeds::text, m."costPerKg"::text, m.note, o."orderNumber",
      to_char(m."createdAt",'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS at,
      CASE WHEN m.kind IN ('SELL','TRANSFER_SALE') THEN (m.proceeds - m.cost)::text END AS profit,
      CASE WHEN m.kind IN ('SELL','TRANSFER_SALE') THEN round(greatest(m.proceeds-m.cost,0)*0.15,4)::text END AS partner
      FROM "StockMovement" m LEFT JOIN "Order" o ON o.id=m."orderId"
      WHERE m."createdAt" >= (${start}::date::timestamp AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC'
        AND m."createdAt" < ((${start}::date + interval '1 month') AT TIME ZONE 'Africa/Cairo') AT TIME ZONE 'UTC'
      ORDER BY m."createdAt" DESC,m.id DESC`,
  ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  return { products, movements, currency: env.DEFAULT_CURRENCY };
}

export async function moveStock(input: IMovementInput, employeeId: string) {
  const { id, productId, kind, note } = input;
  const kg = new Prisma.Decimal(input.kg);
  const zero = new Prisma.Decimal(0);
  return prisma.$transaction(async (tx) => {
    const [product] = await tx.$queryRaw<{ nameAr: string }[]>`
      SELECT "nameAr" FROM "Product" WHERE id=${productId} AND "productType"='FINISHED' FOR UPDATE`;
    if (!product) throw new NotFoundError("Product not found", "PRODUCT_NOT_FOUND");
    if (kind === "BUY") {
      await tx.$executeRaw`INSERT INTO "StockBalance" ("productId") VALUES (${productId}) ON CONFLICT DO NOTHING`;
    }
    const [balance] = await tx.$queryRaw<IBalance[]>`SELECT * FROM "StockBalance" WHERE "productId"=${productId} FOR UPDATE`;
    const source = kind === "SELL" ? balance?.branchKg : balance?.mainKg;
    if (!balance || (kind !== "BUY" && (!source || source.lt(kg)))) {
      throw new ConflictError("Insufficient stock", "STOCK_INSUFFICIENT");
    }
    const rate = kind === "BUY" ? new Prisma.Decimal(input.rate!) : kind === "SELL" ? balance.branchRate : balance.mainRate;
    const main = kind === "BUY" ? kg : kind === "SELL" ? zero : kg.negated();
    const branch = kind === "TRANSFER" ? kg : kind === "SELL" ? kg.negated() : zero;
    const inserted = await tx.$executeRaw`
      INSERT INTO "StockMovement" (id,"productId","productName",kind,"mainDelta","branchDelta","costPerKg",cost,proceeds,"employeeId",note)
      VALUES (${id},${productId},${product.nameAr},${kind},${main}::numeric,${branch}::numeric,${rate}::numeric,round(${kg}::numeric*${rate}::numeric,4),
        ${input.proceeds ?? "0"}::numeric,${employeeId},${note || null}) ON CONFLICT DO NOTHING`;
    if (!inserted) throw new ConflictError("Already recorded", "ALREADY_RECORDED");
    await tx.$executeRaw`UPDATE "StockBalance" SET
      "mainRate"=CASE WHEN ${kind}='BUY' THEN oe_stock_rate("mainKg","mainRate",${kg}::numeric,${rate}::numeric) ELSE "mainRate" END,
      "branchRate"=CASE WHEN ${kind}='TRANSFER' THEN oe_stock_rate("branchKg","branchRate",${kg}::numeric,${rate}::numeric) ELSE "branchRate" END,
      "mainKg"="mainKg"+${main}::numeric, "branchKg"="branchKg"+${branch}::numeric WHERE "productId"=${productId}`;
    await tx.auditLog.create({ data: { actorEmployeeId: employeeId, module: "operations", action: `STOCK_${kind}`,
      entityType: "StockMovement", entityId: id, newValues: { productId, kg: input.kg, kind } } });
    return { id };
  });
}
