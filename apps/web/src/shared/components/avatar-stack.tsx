import { Avatar, AvatarFallback, AvatarImage } from '@ui/avatar';

import { cn } from '@lib/utils';

import { getInitials } from '@/shared/utils/format';

const MAX_VISIBLE_AVATARS = 5;

interface AvatarStackItem {
  id: string;
  realName: string | null;
  avatarUrl: string | null;
}

interface AvatarStackProps {
  items: AvatarStackItem[];
  maxVisible?: number;
  className?: string;
}

export function AvatarStack({
  items,
  maxVisible = MAX_VISIBLE_AVATARS,
  className,
}: AvatarStackProps) {
  const visibleItems = items.slice(0, maxVisible);
  const remainingCount = items.length - maxVisible;

  return (
    <div className={cn('flex -space-x-2', className)}>
      {visibleItems.map(item => (
        <Avatar key={item.id} size="default" className="border-background border-2">
          <AvatarImage src={item.avatarUrl ?? undefined} alt={item.realName ?? 'User'} />
          <AvatarFallback className="text-[10px]">{getInitials(item.realName)}</AvatarFallback>
        </Avatar>
      ))}
      {remainingCount > 0 && (
        <div className="border-background bg-muted text-muted-foreground flex size-8 items-center justify-center rounded-full border-2 text-[10px] font-medium">
          +{remainingCount}
        </div>
      )}
    </div>
  );
}
