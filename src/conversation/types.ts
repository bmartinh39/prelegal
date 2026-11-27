import type { AnswerValue } from '@/document/types';

export type ChatRole = 'assistant' | 'user';

export type ChatMessageKind =
  | 'greeting'
  | 'question'
  | 'answer'
  | 'clarification'
  | 'confirmation'
  | 'update'
  | 'completion';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  text: string;
  kind: ChatMessageKind;
  questionKey?: string;
  createdAt: string;
}

export interface PendingConfirmation {
  key: string;
  value: AnswerValue;
  questionLabel: string;
  provenance: 'user' | 'ai';
}

export interface ConversationState {
  messages: ChatMessage[];
  pendingConfirmation: PendingConfirmation | null;
}
