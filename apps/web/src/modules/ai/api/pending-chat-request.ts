import { aiApi } from '../api/ai.api';
import type { ChatConversation, ChatMessage } from '../types/chat.types';

const STORAGE_KEY = 'ai_chat_history';

interface PendingRequest {
  conversationId: string;
  messages: ChatMessage[];
  promise: Promise<string>;
}

type Listener = () => void;

let pendingRequest: PendingRequest | null = null;
let resolvedResult: {
  conversationId: string;
  updatedMessages: ChatMessage[];
} | null = null;
let rejectedResult: {
  conversationId: string;
  error: unknown;
  messages: ChatMessage[];
} | null = null;
const listeners = new Set<Listener>();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function persistAssistantReply(conversationId: string, assistantMsg: ChatMessage): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const conversations: ChatConversation[] = JSON.parse(raw);
    const updated = conversations.map(conv => {
      if (conv.id !== conversationId) return conv;
      return {
        ...conv,
        messages: [...(conv.messages as ChatMessage[]), assistantMsg],
        updatedAt: new Date().toISOString(),
      };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Silent fail — localStorage may be unavailable
  }
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function startBackgroundRequest(conversationId: string, messages: ChatMessage[]): void {
  const history = messages.map(m => ({ role: m.role, content: m.content }));
  const promise = aiApi.sendMessage({ messages: history });

  pendingRequest = { conversationId, messages, promise };
  resolvedResult = null;
  rejectedResult = null;

  promise
    .then(reply => {
      if (pendingRequest?.promise === promise) {
        const assistantMsg: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: reply,
          timestamp: new Date(),
        };
        persistAssistantReply(conversationId, assistantMsg);
        const updatedMessages = [...messages, assistantMsg];
        resolvedResult = { conversationId, updatedMessages };
        pendingRequest = null;
        notifyListeners();
      }
    })
    .catch(error => {
      if (pendingRequest?.promise === promise) {
        rejectedResult = { conversationId, error, messages };
        pendingRequest = null;
        notifyListeners();
      }
    });
}

export function getPendingConversationId(): string | null {
  return pendingRequest?.conversationId ?? null;
}

export function hasPendingRequest(): boolean {
  return pendingRequest !== null;
}

export function consumeResolvedResult() {
  const result = resolvedResult;
  resolvedResult = null;
  return result;
}

export function consumeRejectedResult() {
  const result = rejectedResult;
  rejectedResult = null;
  return result;
}

export function clearPendingRequest() {
  pendingRequest = null;
  resolvedResult = null;
  rejectedResult = null;
}
