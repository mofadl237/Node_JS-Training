import { Skeleton } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";

const ROWS = [0, 1, 2, 3, 4, 5];

const PackagesTableSkeleton = () => (
  <div className="space-y-4" aria-hidden="true">
    <Skeleton className="h-24 w-full" />
    <Skeleton className="h-12 w-full" />
    <Table>
      <THead>
        <TR>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-24" /></TH>
          <TH><Skeleton className="h-4 w-16" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-24" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
          <TH><Skeleton className="h-4 w-20" /></TH>
        </TR>
      </THead>
      <TBody>
        {ROWS.map((row) => (
          <TR key={row}>
            <TD><Skeleton className="h-4 w-24" /></TD>
            <TD><Skeleton className="h-4 w-40" /></TD>
            <TD><Skeleton className="h-4 w-20" /></TD>
            <TD><Skeleton className="h-4 w-24" /></TD>
            <TD><Skeleton className="h-4 w-32" /></TD>
            <TD><Skeleton className="h-4 w-20" /></TD>
            <TD><Skeleton className="h-4 w-24" /></TD>
            <TD><Skeleton className="h-4 w-20" /></TD>
          </TR>
        ))}
      </TBody>
    </Table>
  </div>
);

export default PackagesTableSkeleton;
