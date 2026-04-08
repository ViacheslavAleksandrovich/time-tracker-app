import { useCallback, useMemo, useRef, useState } from 'react';

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@ui/button';
import { Separator } from '@ui/separator';

import { cn } from '@lib/utils';

import { ChatEmptyState } from '../components/ChatEmptyState';
import { ChatHistorySidebar } from '../components/ChatHistorySidebar';
import { ChatInput } from '../components/ChatInput';
import { ChatMessageItem } from '../components/ChatMessageItem';
import { TypingIndicator } from '../components/TypingIndicator';
import { useChat } from '../hooks/useChat';
import { useChatHistory } from '../hooks/useChatHistory';

export const AiAssistantPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const focusInput = useCallback(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const {
    conversations,
    activeConversation,
    activeConversationId,
    createConversation,
    selectConversation,
    deleteConversation,
    updateMessages,
    startNewChat,
  } = useChatHistory();

  const messages = useMemo(() => activeConversation?.messages ?? [], [activeConversation]);

  const handleMessagesChange = useCallback(
    (updated: typeof messages, conversationId?: string) => {
      const targetId = conversationId ?? activeConversationId;
      if (targetId) {
        updateMessages(targetId, updated);
      }
    },
    [activeConversationId, updateMessages]
  );

  const handleFirstMessage = useCallback((): string | undefined => {
    if (!activeConversationId) {
      return createConversation();
    }
    return undefined;
  }, [activeConversationId, createConversation]);

  const { input, setInput, handleSubmit, isPending, pendingConversationId, bottomRef } = useChat({
    messages,
    activeConversationId,
    onMessagesChange: handleMessagesChange,
    onFirstMessage: handleFirstMessage,
  });

  const SCORING_CODE_BLOCK = '```scoring-result';

  const isCurrentChatPending = isPending && pendingConversationId === activeConversationId;

  const lastAssistantMessage = useMemo(
    () => [...messages].reverse().find(m => m.role === 'assistant')?.content ?? '',
    [messages]
  );

  const isScoringRequest = useMemo(
    () => isCurrentChatPending && lastAssistantMessage.includes(SCORING_CODE_BLOCK),
    [isCurrentChatPending, lastAssistantMessage]
  );

  const handleSuggestionClick = (prompt: string) => {
    setInput(prompt);
  };

  const handleSelectConversation = (id: string) => {
    selectConversation(id);
    setIsSidebarOpen(false);
    focusInput();
  };

  return (
    <div className="absolute inset-0 flex overflow-hidden">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div
        className={cn(
          'fixed inset-y-0 left-0 z-30 transition-transform duration-200 md:static md:z-auto md:translate-x-0 md:transition-none',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <ChatHistorySidebar
          conversations={conversations}
          activeConversationId={activeConversationId}
          isPending={isPending}
          pendingConversationId={pendingConversationId}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={deleteConversation}
          onNewChat={() => {
            startNewChat();
            setIsSidebarOpen(false);
            focusInput();
          }}
        />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4 sm:py-4 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 md:hidden"
            onClick={() => setIsSidebarOpen(prev => !prev)}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </Button>
          <div>
            <h1 className="text-xl font-bold sm:text-2xl">AI Assistant</h1>
          </div>
        </div>

        <Separator />

        <div className="flex flex-1 flex-col overflow-hidden">
          {messages.length === 0 ? (
            <ChatEmptyState onSuggestionClick={handleSuggestionClick} />
          ) : (
            <div className="flex-1 overflow-y-auto p-3 sm:p-6">
              <div className="mx-auto flex max-w-3xl flex-col gap-4 sm:gap-6">
                {messages.map(message => (
                  <ChatMessageItem key={message.id} message={message} />
                ))}
                {isCurrentChatPending && <TypingIndicator isScoringRequest={isScoringRequest} />}
                <div ref={bottomRef} />
              </div>
            </div>
          )}
        </div>

        <Separator />

        <div className="mx-auto w-full max-w-3xl shrink-0">
          <ChatInput
            ref={inputRef}
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            isPending={isPending}
          />
        </div>
      </div>
    </div>
  );
};
