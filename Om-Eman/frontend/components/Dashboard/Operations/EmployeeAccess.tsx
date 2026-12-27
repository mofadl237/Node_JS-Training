"use client";

import { useTranslations } from "next-intl";
import { ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import Dialog from "@/components/ui/Dialog";
import { useUpdateMemberMutation } from "@/store/dashboardOperationsEndpoints";
import type { TMember, TMemberAccess } from "@/validation/adminOperations";
import { cn } from "@/lib/utils";

interface IProps { member: TMember }

const EmployeeAccess = ({ member }: IProps) => {
  const t = useTranslations("dashboard");
  const [change, { isLoading, error, reset }] = useUpdateMemberMutation();
  const { role, status, id } = member;
  const active = status === "ACTIVE";
  const admin = role === "ADMIN";
  const Icon = admin ? ShieldCheck : UserRound;
  const actions: (TMemberAccess & { label: string })[] = [
    { id, role: admin ? "STAFF" : "ADMIN", status, label: admin ? "makeStaff" : "makeAdmin" },
    { id, role, status: active ? "DISABLED" : "ACTIVE", label: active ? "disable" : "enable" },
  ];
  return (
    <li className="space-y-3 border-t border-ink/10 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-card-1 text-primary"><Icon aria-hidden /></span>
        <div className="min-w-0 grow [overflow-wrap:anywhere]">
          <p className="font-bold">{member.fullName} · {t(`roles.${role}`)}</p>
          <bdi className="text-sm text-ink-soft">{member.email}</bdi>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-xs font-bold", active ? "bg-success/10 text-success" : "bg-danger/10 text-danger")}>
          {t(`operations.employees.${status}`)}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map(({ label, ...body }) => (
          <Dialog key={label} title={t(`operations.employees.${label}`)} body={`${member.fullName} · ${member.email}`}
            confirmLabel={t("operations.confirm")} cancelLabel={t("operations.cancel")} isBusy={isLoading} onOpen={reset}
            error={error ? t("operations.failed") : null} onConfirm={async () => {
              const result = await change(body);
              if (result.error) return false;
              toast.success(t("operations.saved"));
              return true;
            }} trigger={(props) => <Button {...props} variant="soft" size="sm" className={label === "disable" ? "text-danger" : ""}>{t(`operations.employees.${label}`)}</Button>} />
        ))}
      </div>
    </li>
  );
};

export default EmployeeAccess;
