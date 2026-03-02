import { useCallback, useEffect, useState } from 'react';

import type { ChatConversation, ChatMessage } from '../types/chat.types';

const STORAGE_KEY = 'ai_chat_history';
const MAX_TITLE_LENGTH = 40;
const MAX_CONVERSATIONS = 50;

const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const buildTitle = (firstUserMessage: string): string => {
  const trimmed = firstUserMessage.trim();
  return trimmed.length > MAX_TITLE_LENGTH ? `${trimmed.slice(0, MAX_TITLE_LENGTH)}…` : trimmed;
};

const deserializeConversations = (raw: string): ChatConversation[] => {
  try {
    const parsed = JSON.parse(raw) as ChatConversation[];
    return parsed.map(conv => ({
      ...conv,
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map(msg => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    }));
  } catch {
    return [];
  }
};

const loadFromStorage = (): ChatConversation[] => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  return deserializeConversations(raw);
};

const saveToStorage = (conversations: ChatConversation[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
};

export const useChatHistory = () => {
  const [conversations, setConversations] = useState<ChatConversation[]>(loadFromStorage);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  const activeConversation = conversations.find(c => c.id === activeConversationId) ?? null;

  useEffect(() => {
    saveToStorage(conversations);
  }, [conversations]);

  const createConversation = useCallback((): string => {
    const id = generateId();
    const now = new Date();
    const newConversation: ChatConversation = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: now,
      updatedAt: now,
    };
    setConversations(prev => {
      const updated = [newConversation, ...prev];
      return updated.slice(0, MAX_CONVERSATIONS);
    });
    setActiveConversationId(id);
    return id;
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations(prev => prev.filter(c => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    },
    [activeConversationId]
  );

  const updateMessages = useCallback((conversationId: string, messages: ChatMessage[]) => {
    setConversations(prev =>
      prev.map(conv => {
        if (conv.id !== conversationId) return conv;

        const firstUserMsg = messages.find(m => m.role === 'user');
        const title =
          conv.title === 'New Chat' && firstUserMsg ? buildTitle(firstUserMsg.content) : conv.title;

        return { ...conv, messages, title, updatedAt: new Date() };
      })
    );
  }, []);

  const startNewChat = useCallback(() => {
    setActiveConversationId(null);
  }, []);

  return {
    conversations,
    activeConversation,
    activeConversationId,
    createConversation,
    selectConversation,
    deleteConversation,
    updateMessages,
    startNewChat,
  };
};
