"use client";

import { memo } from "react";
import { buttonVariants, Button } from "@/components/ui/Button";
import {
  FORM_BUTTON_MOTION_CLASS,
  FORM_FOOTER_MOTION_CLASS,
} from "@/components/Dashboard/Products/Form/formControlClass";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface IProps {
  href: string;
  submit: string;
  cancel: string;
  isBusy: boolean;
}

const PackageFormFooter = ({ href, submit, cancel, isBusy }: IProps) => (
  <div
    className={`flex flex-col-reverse gap-3 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-end ${FORM_FOOTER_MOTION_CLASS}`}
  >
    <Link href={href} className={cn(buttonVariants({ variant: "ghost" }), FORM_BUTTON_MOTION_CLASS)}>
      {cancel}
    </Link>
    <Button type="submit" isLoading={isBusy} className={FORM_BUTTON_MOTION_CLASS}>
      {submit}
    </Button>
  </div>
);

export default memo(PackageFormFooter);
