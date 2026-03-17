import { Skeleton } from '@ui/skeleton';
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ui/table';

const SKELETON_ROWS = 8;
const SKELETON_WEEK_COLS = 5;

const SKELETON_COLUMNS = [
  'Employee',
  'Projects',
  'Week 1',
  'Week 2',
  'Week 3',
  'Week 4',
  'Week 5',
  'Per Project Total',
  'Total',
  'Employed Time %',
  'PTO Hours',
  'PM',
  'Format',
];

export function TeamReportTableSkeleton() {
  return (
    <div className="h-full overflow-auto">
      <table className="w-full caption-bottom border-collapse text-[13px]">
        <TableHeader className="sticky top-0 z-20 [&_tr]:border-b-0">
          <TableRow className="border-b border-[#E5E5E5] bg-[#FAFAFA] hover:bg-[#FAFAFA]">
            {SKELETON_COLUMNS.map(col => (
              <TableHead key={col} className="px-3 py-2.5">
                <Skeleton className="h-4 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, rowIndex) => (
            <TableRow key={rowIndex} className="border-b border-[#E5E5E5] hover:bg-[#FAFAFA]">
              <TableCell className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </TableCell>
              <TableCell className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-2 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </TableCell>
              {Array.from({ length: SKELETON_WEEK_COLS }).map((_, colIndex) => (
                <TableCell key={colIndex} className="px-3 py-2.5">
                  <Skeleton className="h-4 w-12" />
                </TableCell>
              ))}
              <TableCell className="px-3 py-2.5">
                <Skeleton className="h-4 w-12" />
              </TableCell>
              <TableCell className="px-3 py-2.5">
                <Skeleton className="h-4 w-8" />
              </TableCell>
              <TableCell className="px-3 py-2.5">
                <Skeleton className="h-4 w-28" />
              </TableCell>
              <TableCell className="px-3 py-2.5">
                <Skeleton className="h-4 w-6" />
              </TableCell>
              <TableCell className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Skeleton className="size-6 rounded-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </TableCell>
              <TableCell className="px-3 py-2.5">
                <Skeleton className="h-4 w-16" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </table>
    </div>
  );
}
