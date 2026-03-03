import { privateApiClient } from '@/shared/api';
import { apiEndpoints } from '@/shared/constants';

import type { ChatMessage } from '../types/chat.types';

interface SendChatPayload {
  messages: Pick<ChatMessage, 'role' | 'content'>[];
}

interface SendChatResponse {
  success: boolean;
  data: { reply: string };
}

export const aiApi = {
  sendMessage: async (payload: SendChatPayload): Promise<string> => {
    const { data } = await privateApiClient.post<SendChatResponse>(apiEndpoints.ai.chat, payload);
    return data.data.reply;
  },
};
