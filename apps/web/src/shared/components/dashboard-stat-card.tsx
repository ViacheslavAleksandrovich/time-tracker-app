import type { LucideIcon } from 'lucide-react';

import { Card, CardContent } from '@ui/card';
import { Skeleton } from '@ui/skeleton';

import { cn } from '@lib/utils';

interface DashboardStatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  sub?: string;
  iconClassName?: string;
  isLoading?: boolean;
}

export function DashboardStatCard({
  icon: Icon,
  label,
  value,
  sub,
  iconClassName,
  isLoading,
}: DashboardStatCardProps) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <CardContent className="p-0">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <p className="text-muted-foreground font-onest text-xs font-medium tracking-wide uppercase">
              {label}
            </p>
            {isLoading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <p className="font-exo2 text-2xl leading-none font-semibold">{value}</p>
            )}
            {sub && !isLoading && <p className="text-muted-foreground font-onest text-xs">{sub}</p>}
            {isLoading && sub && <Skeleton className="h-3 w-24" />}
          </div>
          <span
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-lg',
              iconClassName ?? 'bg-muted text-muted-foreground'
            )}
          >
            <Icon size={18} />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
