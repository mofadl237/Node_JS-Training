"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useSaveMerchantSetting } from "@/hooks/useSaveMerchantSetting";
import type { IOnlinePaymentDestination } from "@/interface/onlinePayment";
import PaymentMethodForm from "./PaymentMethodForm";
import PaymentMethodsList from "./PaymentMethodsList";

interface IProps {
  initialMethods: IOnlinePaymentDestination[];
}

const PaymentMethodsManager = ({ initialMethods }: IProps) => {
  const t = useTranslations("dashboard.paymentDestinations");
  const { save, isSaving } = useSaveMerchantSetting("ONLINE_PAYMENT_DESTINATIONS");
  const [methods, setMethods] = useState(initialMethods);
  const [editor, setEditor] = useState<IOnlinePaymentDestination | null>(null);
  const saving = useRef(false);

  const persist = async (next: IOnlinePaymentDestination[]) => {
    if (saving.current) return false;
    saving.current = true;
    try {
      if (!await save({ methods: next })) return false;
      setMethods(next);
      setEditor(null);
      return true;
    } finally {
      saving.current = false;
    }
  };

  const handleAdd = () => setEditor({
    id: crypto.randomUUID(), channel: "BANK_TRANSFER", enabled: true,
    label: "", destination: "", beneficiary: null, link: null, qr: null,
  });

  return (
    <div className="space-y-4">
      <Button onClick={handleAdd} disabled={Boolean(editor) || isSaving || methods.length >= 20}>
        <Plus aria-hidden="true" className="size-4" />{t("add")}
      </Button>
      {editor ? (
        <PaymentMethodForm key={editor.id} initialMethod={editor} isSaving={isSaving}
          onCancel={() => setEditor(null)} onSave={(method) => persist(methods.some(({ id }) => id === method.id)
            ? methods.map((current) => current.id === method.id ? method : current)
            : [...methods, method])} />
      ) : null}
      <PaymentMethodsList methods={methods} isBusy={Boolean(editor) || isSaving}
        onEdit={setEditor} onRemove={(id) => persist(methods.filter((method) => method.id !== id))} />
    </div>
  );
};

export default PaymentMethodsManager;
