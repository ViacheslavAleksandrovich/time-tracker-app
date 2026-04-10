import { useCallback, useEffect, useRef, useState } from 'react';

import axios from 'axios';
import { toast } from 'sonner';

import {
  consumeRejectedResult,
  consumeResolvedResult,
  getPendingConversationId,
  hasPendingRequest,
  startBackgroundRequest,
  subscribe,
} from '../api/pending-chat-request';
import type { ChatMessage } from '../types/chat.types';

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const HTTP_TOO_MANY_REQUESTS = 429;

const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status === HTTP_TOO_MANY_REQUESTS) {
      return 'AI service is temporarily unavailable due to rate limiting. Please try again in a moment.';
    }
    return (
      error.response?.data?.message ??
      'AI service is currently unavailable. Please try again later.'
    );
  }
  return 'Something went wrong. Please try again.';
};

interface UseChatOptions {
  messages: ChatMessage[];
  activeConversationId: string | null;
  onMessagesChange: (messages: ChatMessage[], conversationId?: string) => void;
  onFirstMessage?: () => string | undefined;
}

export const useChat = ({
  messages,
  activeConversationId,
  onMessagesChange,
  onFirstMessage,
}: UseChatOptions) => {
  const [input, setInput] = useState('');
  const [isPending, setIsPending] = useState(() => hasPendingRequest());
  const [pendingConversationId, setPendingConversationId] = useState<string | undefined>(
    () => getPendingConversationId() ?? undefined
  );
  const bottomRef = useRef<HTMLDivElement>(null);
  const pendingMessagesRef = useRef<ChatMessage[]>([]);
  const onMessagesChangeRef = useRef(onMessagesChange);

  useEffect(() => {
    onMessagesChangeRef.current = onMessagesChange;
  });

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const consumeResults = useCallback(() => {
    const resolved = consumeResolvedResult();
    if (resolved) {
      pendingMessagesRef.current = resolved.updatedMessages;
      onMessagesChangeRef.current(resolved.updatedMessages, resolved.conversationId);
      setIsPending(false);
      setPendingConversationId(undefined);
      setTimeout(scrollToBottom, 50);
      return;
    }

    const rejected = consumeRejectedResult();
    if (rejected) {
      const errorText = getErrorMessage(rejected.error);
      toast.error(errorText);
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: `${errorText}`,
        timestamp: new Date(),
      };
      const updated = [...rejected.messages, errorMsg];
      pendingMessagesRef.current = updated;
      onMessagesChangeRef.current(updated, rejected.conversationId);
      setIsPending(false);
      setPendingConversationId(undefined);
      setTimeout(scrollToBottom, 50);
    }
  }, [scrollToBottom]);

  useEffect(() => {
    const id = setTimeout(consumeResults, 0);
    return () => clearTimeout(id);
  }, [consumeResults]);

  useEffect(() => {
    return subscribe(() => {
      consumeResults();
    });
  }, [consumeResults]);

  const sendMessage = useCallback(
    (userMessage: string) => {
      let targetConversationId: string | undefined;
      if (messages.length === 0) {
        targetConversationId = onFirstMessage?.();
      } else {
        targetConversationId = activeConversationId ?? undefined;
      }
      setPendingConversationId(targetConversationId);
      setIsPending(true);

      const userMsg: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: userMessage,
        timestamp: new Date(),
      };
      const updated = [...messages, userMsg];
      pendingMessagesRef.current = updated;
      onMessagesChange(updated, targetConversationId);
      setInput('');
      setTimeout(scrollToBottom, 50);

      startBackgroundRequest(targetConversationId ?? '', updated);
    },
    [messages, activeConversationId, onFirstMessage, onMessagesChange, scrollToBottom]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isPending) return;
      sendMessage(trimmed);
    },
    [input, isPending, sendMessage]
  );

  return {
    input,
    setInput,
    handleSubmit,
    isPending,
    pendingConversationId,
    bottomRef,
  };
};
