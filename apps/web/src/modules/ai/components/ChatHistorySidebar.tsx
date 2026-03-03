import { Loader2, MessageSquare, Plus, Trash2 } from 'lucide-react';

import { Button } from '@ui/button';
import { ScrollArea } from '@ui/scroll-area';

import { cn } from '@lib/utils';

import type { ChatConversation } from '../types/chat.types';

interface ChatHistorySidebarProps {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  isPending: boolean;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
  onNewChat: () => void;
}

const formatRelativeDate = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export const ChatHistorySidebar = ({
  conversations,
  activeConversationId,
  isPending,
  onSelectConversation,
  onDeleteConversation,
  onNewChat,
}: ChatHistorySidebarProps) => {
  return (
    <div className="bg-background flex h-full w-64 shrink-0 flex-col border-r">
      <div className="p-3">
        <Button variant="outline" className="w-full justify-start gap-2" onClick={onNewChat}>
          <Plus className="h-4 w-4" />
          New Chat
        </Button>
      </div>

      <ScrollArea className="flex-1">
        {conversations.length === 0 ? (
          <div className="text-muted-foreground px-4 py-8 text-center text-sm">
            No conversations yet
          </div>
        ) : (
          <div className="flex flex-col gap-0.5 px-2 pb-4">
            {conversations.map((conv, index) => {
              const showDateLabel =
                index === 0 ||
                formatRelativeDate(conv.updatedAt) !==
                  formatRelativeDate(conversations[index - 1].updatedAt);

              return (
                <div key={conv.id}>
                  {showDateLabel && (
                    <p className="text-muted-foreground px-2 pt-3 pb-1 text-xs font-medium">
                      {formatRelativeDate(conv.updatedAt)}
                    </p>
                  )}
                  <div
                    className={cn(
                      'group flex cursor-pointer items-center gap-2 rounded-md py-2 pr-1 pl-3 text-sm transition-colors',
                      conv.id === activeConversationId
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                    )}
                    onClick={() => onSelectConversation(conv.id)}
                  >
                    {isPending && conv.id === activeConversationId ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                    ) : (
                      <MessageSquare className="h-4 w-4 shrink-0" />
                    )}
                    <span className="flex-1">{conv.title}</span>
                    <button
                      className="text-muted-foreground hover:text-destructive ml-auto h-6 w-6 shrink-0 cursor-pointer rounded p-1 opacity-0 transition-all group-hover:opacity-100 hover:bg-transparent"
                      onClick={e => {
                        e.stopPropagation();
                        onDeleteConversation(conv.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
