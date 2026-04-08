import { useCallback, useRef, useState } from 'react';

import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';

import { aiApi } from '../api/ai.api';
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
  const [pendingConversationId, setPendingConversationId] = useState<string | undefined>(undefined);
  const bottomRef = useRef<HTMLDivElement>(null);
  const pendingMessagesRef = useRef<ChatMessage[]>([]);
  const pendingConversationIdRef = useRef<string | undefined>(undefined);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const { mutate: sendMessage, isPending } = useMutation({
    mutationFn: () => {
      const history = pendingMessagesRef.current.map(m => ({ role: m.role, content: m.content }));
      return aiApi.sendMessage({ messages: history });
    },
    onMutate: (userMessage: string) => {
      let targetConversationId: string | undefined;
      if (messages.length === 0) {
        targetConversationId = onFirstMessage?.();
      } else {
        targetConversationId = activeConversationId ?? undefined;
      }
      pendingConversationIdRef.current = targetConversationId;
      setPendingConversationId(targetConversationId);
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
    },
    onSuccess: reply => {
      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: reply,
        timestamp: new Date(),
      };
      const updated = [...pendingMessagesRef.current, assistantMsg];
      pendingMessagesRef.current = updated;
      onMessagesChange(updated, pendingConversationIdRef.current);
      setPendingConversationId(undefined);
      setTimeout(scrollToBottom, 50);
    },
    onError: error => {
      const errorText = getErrorMessage(error);
      toast.error(errorText);
      const errorMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: `${errorText}`,
        timestamp: new Date(),
      };
      const updated = [...pendingMessagesRef.current, errorMsg];
      pendingMessagesRef.current = updated;
      onMessagesChange(updated, pendingConversationIdRef.current);
      setPendingConversationId(undefined);
      setTimeout(scrollToBottom, 50);
    },
  });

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
