import { Bot } from 'lucide-react';

export const TypingIndicator = () => (
  <div className="flex gap-3">
    <div className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full">
      <Bot size={16} />
    </div>
    <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
      <div className="flex items-center gap-1">
        <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:0ms]" />
        <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:150ms]" />
        <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:300ms]" />
      </div>
    </div>
  </div>
);
