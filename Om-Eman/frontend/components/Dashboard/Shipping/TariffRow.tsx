"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TD, TR } from "@/components/ui/Table";
import type { IShippingTariffRow } from "@/interface";
import { formatDecimalText } from "@/lib/formatDecimalText";

interface IProps {
  row: IShippingTariffRow;
  carrierName: string;
  canEdit: boolean;
  isBusy: boolean;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}

const TariffRow = ({ row, carrierName, canEdit, isBusy, onEdit, onToggle, onDelete }: IProps) => {
  const t = useTranslations();
  const city = row.city ?? t("dashboard.shipping.allCities");

  return (
    <TR>
      <TD className="font-medium">{row.governorate}</TD>
      <TD>{city}</TD>
      <TD>{carrierName}</TD>
      <TD>{formatDecimalText(row.baseCost)}</TD>
      <TD>{row.etaMinDays} - {row.etaMaxDays}</TD>
      <TD>
        <Badge variant={row.isActive ? "primary" : "outline"}>
          {t(row.isActive ? "dashboard.shipping.active" : "dashboard.shipping.inactive")}
        </Badge>
      </TD>
      <TD>
        {canEdit ? (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="soft" size="sm" disabled={isBusy} onClick={onEdit}>
              {t("dashboard.shipping.edit")}
            </Button>
            <Button type="button" variant="soft" size="sm" disabled={isBusy} onClick={onToggle}>
              {t(row.isActive ? "dashboard.shipping.disable" : "dashboard.shipping.enable")}
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={isBusy} onClick={onDelete}>
              {t("dashboard.shipping.delete")}
            </Button>
          </div>
        ) : (
          <span className="text-xs text-ink-soft">{t("dashboard.shipping.readOnly")}</span>
        )}
      </TD>
    </TR>
  );
};

export default TariffRow;
