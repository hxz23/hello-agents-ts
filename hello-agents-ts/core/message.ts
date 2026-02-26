export type MessageRole = 'user' | 'assistant' | 'system' | 'tool' | 'summary';

export interface MessageData {
  role: MessageRole;
  content: string;
  timestamp?: string;
  metadata?: Record<string, any>;
}

export interface Message {
  content: string;
  role: MessageRole;
  timestamp?: Date;
  metadata?: Record<string, any>;
  tool_calls?: {};
  tool_call_id?: string;
}
