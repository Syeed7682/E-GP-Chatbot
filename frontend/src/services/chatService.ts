/**
 * Chat Service (frontend/src/services/chatService.ts).
 * High-level orchestration for user messages, history, and offline dispatch.
 */
import { sendChatQuery, SendChatParams } from './api';
import { ChatApiResponse, ChatMessage } from '../types/egp';
import { saveMessageLocally } from '../utils/indexedDBStorage';

export async function submitChatMessage(
  params: SendChatParams,
  onAssistantMessage?: (msg: ChatMessage) => void
): Promise<ChatApiResponse> {
  // 1. Dispatch chat query (routes to backend with offline fallback)
  const response = await sendChatQuery(params);

  // 2. Persist assistant message to offline cache
  const assistantMsg: ChatMessage = {
    id: `asst-${Date.now()}`,
    sender: 'assistant',
    text: response.answer,
    sources: response.sources,
    portal_screens: response.portal_screens,
    timestamp: Date.now(),
    sync_status: 'synced',
    local_revision: 1,
    answered_offline: response.was_offline
  };

  try {
    await saveMessageLocally(assistantMsg);
  } catch (err) {
    console.warn('Could not persist message locally:', err);
  }

  if (onAssistantMessage) {
    onAssistantMessage(assistantMsg);
  }

  return response;
}

