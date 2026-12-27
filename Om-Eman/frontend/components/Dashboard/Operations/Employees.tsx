"use client";

import { UserPlus, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import { useGetTeamQuery } from "@/store/dashboardOperationsEndpoints";
import { useCreateEmployee } from "@/hooks/useCreateEmployee";
import EmployeeAccess from "./EmployeeAccess";
import { FIELD, PANEL, SPLIT, TITLE } from "./styles";

const Employees = () => {
  const t = useTranslations("dashboard");
  const { data, isError, refetch } = useGetTeamQuery();
  const { busy, submit, error } = useCreateEmployee(refetch);
  return (
    <div className={SPLIT}>
      <form className={PANEL} onSubmit={submit}>
        <h2 className={TITLE}><UserPlus aria-hidden className="text-primary" />{t("operations.employees.create")}</h2>
        {(["fullName", "email", "phone", "password"] as const).map((field) => (
          <label className={FIELD} key={field}>{t(`operations.employees.${field}`)}
            <Input name={field} type={field === "fullName" ? "text" : field === "phone" ? "tel" : field}
              autoComplete={field === "password" ? "new-password" : "off"} required={field !== "phone"} disabled={busy}
              minLength={field === "password" ? 8 : undefined} />
          </label>
        ))}
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-semibold">{t("operations.employees.access")}</legend>
          {(["STAFF", "ADMIN"] as const).map((role) => (
            <label className="flex cursor-pointer gap-3 rounded-md border border-ink/10 p-3 transition-colors has-checked:border-primary has-checked:bg-primary/5" key={role}>
              <input type="radio" className="accent-primary" name="role" value={role} defaultChecked={role === "STAFF"} disabled={busy} />
              <span><b>{t(`roles.${role}`)}</b><span className="block text-sm text-ink-soft">{t(`operations.employees.${role}`)}</span></span>
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <Button type="submit" className="w-full" isLoading={busy}>{t("operations.employees.create")}</Button>
      </form>
      <section className={PANEL}>
        <h2 className={TITLE}><Users aria-hidden className="text-primary" />{t("operations.employees.list")} {data?.data.length}</h2>
        {isError ? <Button variant="soft" onClick={() => refetch()}>{t("operations.retry")}</Button>
          : !data ? <Skeleton className="h-48" /> : data.data.length ? <ul>{data.data.map((member) => <EmployeeAccess key={member.id} member={member} />)}</ul>
          : <p className="text-ink-soft">{t("operations.employees.empty")}</p>}
      </section>
    </div>
  );
};

export default Employees;
