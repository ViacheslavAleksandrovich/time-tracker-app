import { Bot } from 'lucide-react';

const SUGGESTION_PROMPTS = [
  'Find developers with React experience',
  'Who is available this week?',
  'Find available backend developers',
  'Show me all active projects',
] as const;

interface ChatEmptyStateProps {
  onSuggestionClick: (prompt: string) => void;
}

export const ChatEmptyState = ({ onSuggestionClick }: ChatEmptyStateProps) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
    <div className="bg-primary/10 text-primary flex size-16 items-center justify-center rounded-full">
      <Bot size={32} />
    </div>

    <div className="space-y-2">
      <h2 className="text-xl font-semibold">AI Assistant</h2>
      <p className="text-muted-foreground max-w-sm text-sm">
        Ask me anything about your team — skills, availability, project assignments, and more.
      </p>
    </div>

    <div className="grid w-full max-w-md gap-2">
      {SUGGESTION_PROMPTS.map(prompt => (
        <button
          key={prompt}
          onClick={() => onSuggestionClick(prompt)}
          className="border-border hover:bg-muted rounded-lg border px-4 py-2 text-left text-sm transition-colors"
        >
          {prompt}
        </button>
      ))}
    </div>
  </div>
);
