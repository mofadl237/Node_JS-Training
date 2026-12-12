import { Skeleton } from "@/components/ui/Skeleton";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/Table";

const ROWS = [0, 1, 2, 3, 4, 5];

const OrdersTableSkeleton = () => (
  <div className="space-y-4" aria-hidden="true">
    <div className="flex flex-wrap gap-2">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
        <Skeleton key={item} className="h-9 w-24 rounded-full" />
      ))}
    </div>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-11 w-full" />
      ))}
    </div>
    <div className="space-y-3 lg:hidden">
      {ROWS.slice(0, 3).map((row) => (
        <Skeleton key={row} className="h-36 w-full rounded-md" />
      ))}
    </div>
    <div className="hidden lg:block">
      <Table>
        <THead>
          <TR>
            {[0, 1, 2, 3, 4, 5, 6, 7].map((cell) => (
              <TH key={cell}>
                <Skeleton className="h-4 w-20" />
              </TH>
            ))}
          </TR>
        </THead>
        <TBody>
          {ROWS.map((row) => (
            <TR key={row}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((cell) => (
                <TD key={cell}>
                  <Skeleton className="h-4 w-24" />
                </TD>
              ))}
            </TR>
          ))}
        </TBody>
      </Table>
    </div>
  </div>
);

export default OrdersTableSkeleton;
