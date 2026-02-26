export interface LLMResponse {
  content: string;
  model: string;
  usage: LLMResponseUsage;
  latancy_ms: number;
  reasoning_content: string | null;
}

export interface LLMResponseUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

export interface LLMStreamChunk {
  content: string;
}
