import OpenAI from 'openai';
import { BaseLLMAdapter } from './BaseLLMAdapter';
import { LLMResponse, LLMStreamChunk, LLMResponseChoice } from '../llm_response';
import { Message } from '../message';
import { Tool } from '../../tools/tool';
import { zodToJsonSchema } from 'zod-to-json-schema';

export class OpenAIAdapter extends BaseLLMAdapter {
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
    console.log('# OpenAIAdapter invoke');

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
      choices: completion.choices as LLMResponseChoice[],
      content: completion.choices[0].message.content || '',
      model: completion.model,
      usage,
      latancy_ms: latency_ms,
      reasoning_content: null,
    };
  }

  async invokeWithTools(
    message: Message[],
    tools: Tool<any>[],
    toolChoice: string
  ): Promise<LLMResponse> {
    console.log('# OpenAIAdapter invokeWithTools');

    const toolsList = tools.map((tool) => {
      // 完整的 JSON Schema 结构（适配 LLM 函数调用规范）
      const jsonSchema = tool.schema?.toJSONSchema() || {
        type: 'object',
        properties: {},
        required: [],
      };

      return {
        type: 'function' as const,
        function: {
          name: tool.name,
          description: tool.description,
          parameters: jsonSchema, // 返回完整 Schema
        },
      };
    });

    console.log('Tools list:', toolsList);
    const messageList: OpenAI.ChatCompletionMessageParam[] = message.map((msg) => {
      return msg as OpenAI.ChatCompletionMessageParam;
    });

    const nonStreamParams: OpenAI.ChatCompletionCreateParamsNonStreaming = {
      model: this.model || 'gpt-3.5-turbo',
      messages: messageList,
      tools: toolsList,
      tool_choice: toolChoice as any,
    };
    console.log('Request params:', nonStreamParams);
    const start_time = Date.now();

    const completion = await this.openai.chat.completions.create(nonStreamParams);
    console.log(completion);

    const latency_ms = Math.round((Date.now() - start_time) * 1000);

    const usage = completion.usage || {
      prompt_tokens: 0,
      completion_tokens: 0,
      total_tokens: 0,
    };

    return {
      choices: completion.choices as LLMResponseChoice[],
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
