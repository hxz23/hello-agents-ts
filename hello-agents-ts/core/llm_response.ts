export interface LLMResponse {
  choices: LLMResponseChoice[];
  content: string;
  model: string;
  usage: LLMResponseUsage;
  latancy_ms: number;
  reasoning_content: string | null;
}

export interface LLMResponseToolCall {
  id: string;
  function: {
    arguments: string;
    name: string;
  };
  type: string;
}
export interface LLMResponseChoice {
  finish_reason: string;
  index: number;
  message: {
    content: string;
    reasoning_content?: string;
    role: string;
    tool_calls?: LLMResponseToolCall[];
  };
}
export interface LLMResponseUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface LLMStreamChunk {
  content: string;
}
