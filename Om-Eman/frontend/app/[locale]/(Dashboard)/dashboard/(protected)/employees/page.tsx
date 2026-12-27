import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { Skeleton } from "@/components/ui/Skeleton";
import OwnerSection from "@/components/Dashboard/Operations/OwnerSection";
import { ownerMetadata, type IOwnerParams } from "@/lib/server/ownerMetadata";

export const generateMetadata = ownerMetadata("employees");
export default async function Page({ params }: IOwnerParams) {
  setRequestLocale((await params).locale);
  return <Suspense fallback={<Skeleton className="h-80 w-full" />}><OwnerSection page="employees" /></Suspense>;
}
