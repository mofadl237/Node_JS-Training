"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import BranchOrderForm from "./BranchOrderForm";

const BranchOrderPanel = () => {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const t = useTranslations("dashboard.branch");
  const Icon = open ? X : Plus;
  return (
    <section>
      <Button aria-expanded={open} aria-controls="branch-order" onClick={() => { setStarted(true); setOpen(!open); }}>
        <Icon aria-hidden className="size-5" />{t(open ? "hide" : "title")}
      </Button>
      <div id="branch-order" hidden={!open}>{started && <BranchOrderForm />}</div>
    </section>
  );
};

export default BranchOrderPanel;
