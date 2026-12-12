"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface IProps {
  label: string;
}

const PrintInvoiceButton = ({ label }: IProps) => {
  // 2- handlers
  const handlePrint = () => window.print();

  // 3- render
  return (
    <Button onClick={handlePrint}>
      <Printer aria-hidden="true" className="size-4" />
      {label}
    </Button>
  );
};

export default PrintInvoiceButton;
