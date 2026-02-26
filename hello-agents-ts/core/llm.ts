import { Tool } from '../tools/tool';
import { create_adapter } from './llm_adapters';
import { BaseLLMAdapter } from './llms/BaseLLMAdapter';

import { LLMResponse, LLMStreamChunk } from './llm_response';
import { Message } from './message';

interface HelloAgentsLLMOptions {
  /** 模型名称（必选） */
  model: string;
  /** API 密钥（必选） */
  apiKey: string;
  /** 接口基础地址（可选） */
  baseUrl?: string;
  /** 请求超时时间（可选） */
  timeout?: number;
  /** 温度系数（可选） */
  temperature?: number;
  /** 最大令牌数（可选） */
  maxTokens?: number;
}

export class HelloAgentsLLM {
  /** 模型名称 */
  model: string;
  /** API 密钥 */
  api_key: string;
  /** 接口基础地址 */
  base_url?: string;
  /** 请求超时时间 */
  timeout?: number;
  /** 温度系数 */
  temperature?: number;
  /** 最大令牌数 */
  max_tokens?: number;

  #adapter: BaseLLMAdapter;

  constructor(options: HelloAgentsLLMOptions) {
    this.model = options.model;
    this.api_key = options.apiKey;
    this.base_url = options.baseUrl;
    this.timeout = options.timeout;
    this.temperature = options.temperature;
    this.max_tokens = options.maxTokens;

    this.#adapter = create_adapter(this.api_key, this.base_url, this.timeout, this.model);
  }

  async stream_invoke(
    messages: Message[],
    temperature: number = 0.7
  ): Promise<AsyncIterable<LLMStreamChunk>> {
    console.log(`🧠 正在调用 ${this.model} 模型...`);

    try {
      return this.#adapter.streamInvoke(messages);
    } catch (error) {
      console.error(`调用 ${this.model} 模型时出错:`, error);
      throw error;
    }
  }

  async invoke(messages: Message[]): Promise<LLMResponse> {
    console.log(`🧠 正在调用 ${this.model} 模型...`);

    try {
      return this.#adapter.invoke(messages);
    } catch (error) {
      console.error(`调用 ${this.model} 模型时出错:`, error);
      throw error;
    }
  }

  async invokeWithTools(
    messages: Message[],
    tools: Tool<any>[],
    toolChoice: string
  ): Promise<LLMResponse> {
    console.log(`🧠 正在调用 ${this.model} 模型...`);

    try {
      return this.#adapter.invokeWithTools(messages, tools, toolChoice);
    } catch (error) {
      console.error(`调用 ${this.model} 模型时出错:`, error);
      throw error;
    }
  }
}
