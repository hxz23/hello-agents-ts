import OpenAI from 'openai';
import { Message } from './message';
import { LLMResponse, LLMStreamChunk } from './llm_response';
import { Tool } from '../tools/tool';
import { OpenAIAdapter } from './llms/OpenAIAdapter';
import { BaseLLMAdapter } from './llms/BaseLLMAdapter';

export function create_adapter(
  api_key: string,
  base_url?: string,
  timeout?: number,
  model?: string
): BaseLLMAdapter {
  return new OpenAIAdapter(api_key, base_url, timeout, model);
}
