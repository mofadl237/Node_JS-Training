import { memo, type ReactNode } from "react";

interface IProps {
  title: string;
  children: ReactNode;
}

const PackageFormFieldGroup = ({ title, children }: IProps) => (
  <section className="space-y-3 border-t border-ink/10 pt-5">
    <h2 className="font-display text-lg text-ink">{title}</h2>
    {children}
  </section>
);

export default memo(PackageFormFieldGroup);
