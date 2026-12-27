import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { ConflictError } from "../../shared/errors.js";
import type { IExpenseInput } from "./validation.js";

export async function monthlyExpenses(month: string) {
  const start = `${month}-01`;
  const [data] = await prisma.$queryRaw<Record<string, unknown>[]>`
    WITH entries AS (
      SELECT id, category, label, amount, "spentOn", note, "createdAt", "voidedAt" IS NOT NULL AS voided
      FROM "OperatingExpense" WHERE "spentOn" >= ${start}::date AND "spentOn" < ${start}::date + interval '1 month'
    ), groups AS (
      SELECT category, label, sum(amount) AS amount FROM entries WHERE NOT voided GROUP BY category,label
    ) SELECT coalesce(sum(amount) FILTER (WHERE NOT voided),0)::text AS total,
      coalesce(jsonb_agg(jsonb_build_object('id',id,'category',category,'label',label,'amount',amount::text,
        'spentOn',"spentOn",'note',note,'voided',voided) ORDER BY "spentOn" DESC,"createdAt" DESC), '[]') AS entries,
      coalesce((SELECT jsonb_agg(jsonb_build_object('category',category,'label',label,'amount',amount::text)
        ORDER BY amount DESC) FROM groups),'[]') AS groups FROM entries`;
  return { ...data, currency: env.DEFAULT_CURRENCY, month };
}

export async function addExpense(input: IExpenseInput, employeeId: string) {
  const { id, category, spentOn, amount, note } = input;
  const label = category === "OTHER" ? input.label : null;
  return prisma.$transaction(async (tx) => {
    const inserted = await tx.$executeRaw`
      INSERT INTO "OperatingExpense" (id,category,label,amount,"spentOn",note,"employeeId")
      VALUES (${id},${category},${label ?? null},${amount}::numeric,${spentOn}::date,${note || null},${employeeId})
      ON CONFLICT (id) DO NOTHING`;
    if (!inserted) throw new ConflictError("Already recorded", "ALREADY_RECORDED");
    await tx.auditLog.create({ data: { actorEmployeeId: employeeId, module: "operations", action: "EXPENSE_ADDED",
      entityType: "OperatingExpense", entityId: id, newValues: { category, amount, spentOn } } });
    return { id };
  });
}

export async function voidExpense(id: string, employeeId: string) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.$executeRaw`UPDATE "OperatingExpense" SET "voidedAt"=now() AT TIME ZONE 'UTC', "voidedBy"=${employeeId}
      WHERE id=${id} AND "voidedAt" IS NULL`;
    if (!updated) throw new ConflictError("Expense not active", "EXPENSE_NOT_ACTIVE");
    await tx.auditLog.create({ data: { actorEmployeeId: employeeId, module: "operations", action: "EXPENSE_VOIDED",
      entityType: "OperatingExpense", entityId: id } });
    return { id };
  });
}
