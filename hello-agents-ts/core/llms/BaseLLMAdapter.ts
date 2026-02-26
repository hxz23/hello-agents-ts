import { Tool } from '../../tools/tool';
import { LLMResponse, LLMStreamChunk } from '../llm_response';
import { Message } from '../message';

export abstract class BaseLLMAdapter {
  api_key: string;
  base_url?: string;
  timeout?: number;
  model?: string;

  constructor(api_key: string, base_url?: string, timeout?: number, model?: string) {
    this.api_key = api_key;
    this.base_url = base_url;
    this.timeout = timeout;
    this.model = model;
  }

  abstract createClient(): void;

  abstract invoke(message: Message[]): Promise<LLMResponse>;

  abstract invokeWithTools(
    message: Message[],
    tools: Tool<any>[],
    toolChoice: string
  ): Promise<LLMResponse>;

  abstract streamInvoke(message: Message[]): Promise<AsyncIterable<LLMStreamChunk>>;
}
