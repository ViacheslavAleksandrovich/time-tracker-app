import { forwardRef } from 'react';

import { Loader2, Send } from 'lucide-react';

import { Button } from '@ui/button';
import { Textarea } from '@ui/textarea';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isPending: boolean;
}

export const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(
  ({ value, onChange, onSubmit, isPending }, ref) => {
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onSubmit(e as unknown as React.FormEvent);
      }
    };

    return (
      <form onSubmit={onSubmit} className="flex items-end gap-2 p-4">
        <Textarea
          ref={ref}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about employees, skills, availability..."
          rows={1}
          className="max-h-32 min-h-11 flex-1 resize-none"
          disabled={isPending}
        />
        <Button
          type="submit"
          size="icon"
          disabled={!value.trim() || isPending}
          className="shrink-0"
        >
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </Button>
      </form>
    );
  }
);

ChatInput.displayName = 'ChatInput';
