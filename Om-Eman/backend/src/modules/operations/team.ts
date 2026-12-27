import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { ConflictError, ForbiddenError } from "../../shared/errors.js";
import { hashPassword } from "../../utils/password.js";

const role = z.enum(["ADMIN", "STAFF"]);
export const teamInput = z.strictObject({
  fullName: z.string().trim().min(2).max(100), email: z.email().max(200).toLowerCase(),
  phone: z.string().regex(/^\+?\d{8,15}$/).optional(), role,
  password: z.string().min(8).refine((value) => Buffer.byteLength(value) <= 72),
});
export const teamChange = z.strictObject({
  id: z.string().trim().min(1).max(100), role, status: z.enum(["ACTIVE", "DISABLED"]),
});
const select = { id: true, fullName: true, email: true, phone: true, role: true, status: true, lastLoginAt: true } as const;

export const listTeam = () => prisma.employee.findMany({
  where: { role: { not: "OWNER" }, status: { not: "REMOVED" } }, select, orderBy: { createdAt: "desc" },
});

export async function addMember(input: z.infer<typeof teamInput>, actorEmployeeId: string) {
  const passwordHash = await hashPassword(input.password);
  try {
    return await prisma.$transaction(async (tx) => {
      const member = await tx.employee.create({ data: {
        fullName: input.fullName, email: input.email, phone: input.phone ?? null, role: input.role, passwordHash,
      }, select });
      await tx.auditLog.create({ data: { actorEmployeeId, module: "employees", action: "EMPLOYEE_CREATED",
        entityType: "Employee", entityId: member.id, newValues: { role: member.role, status: member.status } } });
      return member;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ConflictError("Email already exists", "EMAIL_ALREADY_REGISTERED");
    }
    throw error;
  }
}

export async function changeMember({ id, role, status }: z.infer<typeof teamChange>, actorEmployeeId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Employee" WHERE id=${id} FOR UPDATE`;
    const previous = await tx.employee.findUnique({ where: { id }, select: { role: true, status: true } });
    if (!previous || previous.role === "OWNER" || id === actorEmployeeId || previous.status === "REMOVED") {
      throw new ForbiddenError("Cannot change this account", "FORBIDDEN");
    }
    const member = await tx.employee.update({ where: { id }, select,
      data: { role, status, disabledAt: status === "DISABLED" ? new Date() : null } });
    await tx.auditLog.create({ data: { actorEmployeeId, module: "employees", action: "EMPLOYEE_ACCESS_CHANGED",
      entityType: "Employee", entityId: id, oldValues: { ...previous }, newValues: { role, status } } });
    return member;
  });
}
