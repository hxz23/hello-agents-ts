import OpenAI from 'openai';
import { Message } from './message';
import { LLMResponse, LLMStreamChunk } from './llm_response';

export class BaseLLMAdapter {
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

  createClient() {
    throw new Error('createClient method must be implemented');
  }

  async invoke(message: Message[]): Promise<LLMResponse> {
    throw new Error('invoke method must be implemented');
  }

  async streamInvoke(message: Message[]): Promise<AsyncIterable<LLMStreamChunk>> {
    throw new Error('streamInvoke method must be implemented');
  }
}

export function create_adapter(
  api_key: string,
  base_url?: string,
  timeout?: number,
  model?: string
): BaseLLMAdapter {
  return new OpenAIAdapter(api_key, base_url, timeout, model);
}

class OpenAIAdapter extends BaseLLMAdapter {
  openai: OpenAI;

  constructor(api_key: string, base_url?: string, timeout?: number, model?: string) {
    super(api_key, base_url, timeout, model);

    this.openai = new OpenAI({
      apiKey: this.api_key,
      baseURL: this.base_url,
      timeout: this.timeout,
    });
  }

  createClient() {
    return this.openai;
  }

  async invoke(message: Message[]): Promise<LLMResponse> {
    const nonStreamParams: OpenAI.ChatCompletionCreateParamsNonStreaming = {
      model: this.model || 'gpt-3.5-turbo',
      messages: message.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })) as OpenAI.ChatCompletionMessageParam[],
    };
    const start_time = Date.now();

    const completion = await this.openai.chat.completions.create(nonStreamParams);

    const latency_ms = Math.round((Date.now() - start_time) * 1000);

    const usage = completion.usage || {
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
    };

    return {
      content: completion.choices[0].message.content || '',
      model: completion.model,
      usage,
      latancy_ms: latency_ms,
      reasoning_content: null,
    };
  }

  async streamInvoke(message: Message[]): Promise<AsyncIterable<LLMStreamChunk>> {
    const streamParams: OpenAI.ChatCompletionCreateParamsStreaming = {
      model: this.model || 'gpt-3.5-turbo',
      messages: message.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })) as OpenAI.ChatCompletionMessageParam[],
      stream: true,
    };

    const completion = await this.openai.chat.completions.create(streamParams);

    async function* generateChunks() {
      for await (const event of completion) {
        if (event.choices && event.choices[0]?.delta?.content) {
          yield {
            content: event.choices[0].delta.content,
          };
        }
      }
    }

    return generateChunks();
  }
}
