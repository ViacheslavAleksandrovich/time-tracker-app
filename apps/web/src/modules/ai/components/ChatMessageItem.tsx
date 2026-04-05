import ReactMarkdown from 'react-markdown';

import { Bot, User } from 'lucide-react';
import remarkGfm from 'remark-gfm';

import { cn } from '@lib/utils';

import type { ChatMessage } from '@/modules/ai/types/chat.types';
import type { ScoringResponse } from '@/modules/ai/types/scoring.types';

import { ScoringCard } from './ScoringCard';

const SCORING_RESULT_LANG = 'language-scoring-result';

interface ChatMessageItemProps {
  message: ChatMessage;
}

export const ChatMessageItem = ({ message }: ChatMessageItemProps) => {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      <div
        className={cn(
          'max-w-[85%] min-w-0 rounded-2xl px-4 py-3 text-sm',
          isUser
            ? 'bg-primary text-primary-foreground rounded-tr-sm'
            : 'bg-muted text-foreground rounded-tl-sm'
        )}
      >
        {isUser ? (
          <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert [&_td]:border-border [&_th]:border-border max-w-none leading-relaxed [&_table]:border-collapse [&_td]:border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-semibold">
            <div className="overflow-x-auto">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ className, children, ...rest }) {
                    if (className === SCORING_RESULT_LANG) {
                      try {
                        const data = JSON.parse(String(children)) as ScoringResponse;
                        return <ScoringCard data={data} />;
                      } catch (error) {
                        console.error('[ChatMessageItem] Failed to parse scoring JSON:', error);
                      }
                    }
                    return (
                      <code className={className} {...rest}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          </div>
        )}
        <span className={cn('mt-1 block text-xs opacity-60')}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};
