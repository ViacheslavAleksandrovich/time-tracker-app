import { Skeleton } from '@ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@ui/table';

const SKELETON_ROWS = 8;

const COLUMNS = [
  { key: 'avatar', width: 'w-10' },
  { key: 'id', width: 'w-24' },
  { key: 'name', width: 'w-36' },
  { key: 'email', width: 'w-48' },
  { key: 'username', width: 'w-28' },
  { key: 'role', width: 'w-24' },
  { key: 'status', width: 'w-20' },
  { key: 'workFormat', width: 'w-24' },
  { key: 'isActive', width: 'w-16' },
  { key: 'provider', width: 'w-20' },
  { key: 'session', width: 'w-20' },
  { key: 'createdAt', width: 'w-28' },
];

export function UserManagementTableSkeleton() {
  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMNS.map(col => (
              <TableHead key={col.key}>
                <Skeleton className={`h-4 ${col.width}`} />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <Skeleton className="size-8 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-6" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-32" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-44" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-16 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-14 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-20 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-12 rounded-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell>
                <Skeleton className="size-7 rounded" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
