"use client";

import { useTranslations } from "next-intl";
import { Table, TBody, TH, THead, TR } from "@/components/ui/Table";
import type { IShippingCarrierRow, IShippingTariffRow } from "@/interface";
import TariffRow from "./TariffRow";

interface IProps {
  tariffs: IShippingTariffRow[];
  carriers: IShippingCarrierRow[];
  canEdit: boolean;
  busyId: string | null;
  onEdit: (row: IShippingTariffRow) => void;
  onToggle: (row: IShippingTariffRow) => void;
  onDelete: (row: IShippingTariffRow) => void;
}

const TariffsTable = ({ tariffs, carriers, canEdit, busyId, onEdit, onToggle, onDelete }: IProps) => {
  const t = useTranslations();
  const carrierName = (id: string) => carriers.find((carrier) => carrier.id === id)?.name ?? "—";

  return (
    <Table>
      <THead>
        <TR>
          <TH>{t("dashboard.shipping.fields.governorate")}</TH>
          <TH>{t("dashboard.shipping.fields.city")}</TH>
          <TH>{t("dashboard.shipping.fields.carrier")}</TH>
          <TH>{t("dashboard.shipping.fields.baseCost")}</TH>
          <TH>{t("dashboard.shipping.fields.eta")}</TH>
          <TH>{t("dashboard.shipping.fields.status")}</TH>
          <TH>{t("dashboard.shipping.fields.actions")}</TH>
        </TR>
      </THead>
      <TBody>
        {tariffs.map((row) => (
          <TariffRow
            key={row.id}
            row={row}
            carrierName={carrierName(row.carrierId)}
            canEdit={canEdit}
            isBusy={busyId === row.id}
            onEdit={() => onEdit(row)}
            onToggle={() => void onToggle(row)}
            onDelete={() => void onDelete(row)}
          />
        ))}
      </TBody>
    </Table>
  );
};

export default TariffsTable;
