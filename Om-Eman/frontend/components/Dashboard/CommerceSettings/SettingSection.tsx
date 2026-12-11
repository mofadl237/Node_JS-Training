import type { ReactNode } from "react";
import type { TMerchantSettingStatus } from "@/interface";
import type { TLocale } from "@/lib/locale";
import SettingStatusBanner from "./SettingStatusBanner";

interface IProps {
  title: string;
  description: string;
  status: TMerchantSettingStatus;
  configVersion: string | null;
  updatedAt: string | null;
  locale: TLocale;
  children: ReactNode;
}

const SettingSection = ({ title, description, status, configVersion, updatedAt, locale, children }: IProps) => (
  <section className="space-y-4 rounded-md border border-ink/10 bg-surface p-5 shadow-rest motion-safe:animate-fade-up motion-reduce:animation-none">
    <header className="space-y-2">
      <h2 className="font-display text-xl text-ink">{title}</h2>
      <p className="text-sm text-ink-soft">{description}</p>
      <SettingStatusBanner
        status={status}
        configVersion={configVersion}
        updatedAt={updatedAt}
        locale={locale}
      />
    </header>
    {children}
  </section>
);

export default SettingSection;
