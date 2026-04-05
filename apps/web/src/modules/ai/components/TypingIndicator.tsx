import { Bot } from 'lucide-react';

import { CandidateCardSkeleton } from './scoring/CandidateCardSkeleton';

interface TypingIndicatorProps {
  isScoringRequest?: boolean;
}

export const TypingIndicator = ({ isScoringRequest = false }: TypingIndicatorProps) => (
  <div className="flex gap-3">
    <div className="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-full">
      <Bot size={16} />
    </div>
    <div className="min-w-0 flex-1">
      <div className="bg-muted mb-3 inline-flex rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex items-center gap-1">
          <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:0ms]" />
          <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:150ms]" />
          <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:300ms]" />
        </div>
      </div>
      {isScoringRequest && <CandidateCardSkeleton />}
    </div>
  </div>
);
