import { useCallback, useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';

import { Bot, Check, Copy, User } from 'lucide-react';
import remarkGfm from 'remark-gfm';

import { cn } from '@lib/utils';

import type { ChatMessage } from '@/modules/ai/types/chat.types';
import type { ScoringResponse } from '@/modules/ai/types/scoring.types';

import { ScoringCard } from './ScoringCard';

const SCORING_RESULT_LANG = 'language-scoring-result';

interface CopyButtonProps {
  text: string;
  isUser: boolean;
}

const COPY_FEEDBACK_DURATION_MS = 2000;

const CopyButton = ({ text, isUser }: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), COPY_FEEDBACK_DURATION_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = useCallback(async () => {
    if (!navigator.clipboard) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      aria-label="Copy message"
      className={cn(
        'text-muted-foreground hover:text-foreground cursor-pointer rounded p-1 transition-colors',
        isUser ? 'hover:bg-primary-foreground/10' : 'hover:bg-muted-foreground/10'
      )}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
};

interface ChatMessageItemProps {
  message: ChatMessage;
}

export const ChatMessageItem = ({ message }: ChatMessageItemProps) => {
  const isUser = message.role === 'user';
  const displayContent = message.content;

  return (
    <div className={cn('group flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full',
          isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}
      >
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      <div className={cn('flex min-w-0 flex-col', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'max-w-[85%] min-w-0 rounded-2xl px-4 py-3 text-sm',
            isUser
              ? 'bg-primary text-primary-foreground rounded-tr-sm'
              : 'bg-muted text-foreground rounded-tl-sm'
          )}
        >
          {isUser ? (
            <p className="leading-relaxed whitespace-pre-wrap">{displayContent}</p>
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
                  {displayContent}
                </ReactMarkdown>
              </div>
            </div>
          )}
          <span className={cn('mt-1 block text-xs opacity-60')}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        <div
          className={cn(
            'mt-1 flex opacity-0 transition-opacity group-hover:opacity-100',
            isUser ? 'justify-end' : 'justify-start'
          )}
        >
          <CopyButton text={message.content} isUser={isUser} />
        </div>
      </div>
    </div>
  );
};
