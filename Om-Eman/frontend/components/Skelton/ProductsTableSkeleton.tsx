import { Skeleton } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";

const ROWS = [0, 1, 2, 3, 4, 5];

const ProductsTableSkeleton = () => (
  <div className="space-y-4" aria-hidden="true">
    <div className="flex flex-col gap-3 sm:flex-row">
      <Skeleton className="h-11 flex-1" />
      <Skeleton className="h-11 w-48" />
      <Skeleton className="h-11 w-32" />
    </div>
    <Table>
      <THead>
        <TR>
          <TH><Skeleton className="h-4 w-24" /></TH>
          <TH><Skeleton className="h-4 w-16" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-16" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
        </TR>
      </THead>
      <TBody>
        {ROWS.map((row) => (
          <TR key={row}>
            <TD><Skeleton className="h-4 w-40" /></TD>
            <TD><Skeleton className="h-4 w-32" /></TD>
            <TD><Skeleton className="h-4 w-24" /></TD>
            <TD><Skeleton className="h-4 w-20" /></TD>
            <TD><Skeleton className="h-4 w-16" /></TD>
            <TD><Skeleton className="h-4 w-28" /></TD>
            <TD><Skeleton className="h-4 w-28" /></TD>
          </TR>
        ))}
      </TBody>
    </Table>
  </div>
);

export default ProductsTableSkeleton;
