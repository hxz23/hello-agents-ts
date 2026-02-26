import { Config } from '../core/config';
import { HelloAgentsLLM } from '../core/llm';
import { Message } from '../core/message';
import { ToolRegistry } from '../tools/tool_registry';
import { Agent } from '../core/agent';
import { EventTypes } from '../core/lifecycle';

export class SimpleAgent extends Agent {
  enableToolCalling: boolean;
  maxToolIterations: number;

  constructor(
    name: string,
    llm: HelloAgentsLLM,
    systemPrompt?: string,
    config?: Config,
    toolRegister?: ToolRegistry,
    enableToolCalling: boolean = true,
    maxToolIterations: number = 3
  ) {
    super(name, llm, systemPrompt, config, toolRegister);
    this.enableToolCalling = enableToolCalling;
    this.maxToolIterations = maxToolIterations;
  }

  async executeRun(input_text: string): Promise<string> {
    const session_start_time = Date.now();

    this.logger?.log('session_start', {
      agent_name: this.name,
      agent_type: this.constructor.name,
    });

    const messages = this.build_messages(input_text);

    this.logger?.log('message_written', {
      role: 'user',
      content: input_text,
    });

    console.log(this.enableToolCalling);
    console.log(this.toolRegister.listTools().length);

    let cur_iteration = 0;
    while (cur_iteration < this.maxToolIterations) {
      cur_iteration++;
      try {
        const llmResponse = await this.llm.invokeWithTools(
          messages,
          this.toolRegister?.listTools() || [],
          'auto'
        );

        console.log(llmResponse.choices[0]);

        this.logger?.log(
          'model_output',
          {
            content: llmResponse.choices[0],
          },
          cur_iteration
        );

        return 'todo';
      } catch (error) {
        this.logger?.log(
          'error',
          {
            error_type: 'LLM_ERROR',
            message: error instanceof Error ? error.message : String(error),
          },
          cur_iteration
        );
      }
    }
    return 'todo';
  }

  private build_messages(input_text: string): Message[] {
    const messages: Message[] = [];

    // 添加系统提示词
    if (this.systemPrompt) {
      messages.push({
        role: 'system',
        content: this.systemPrompt,
      });
    }

    // # 添加历史消息
    // for msg in self._history:
    //     messages.append({
    //         "role": msg.role,
    //         "content": msg.content
    //     })

    // 添加用户问题
    messages.push({
      role: 'user',
      content: input_text,
    });

    return messages;
  }
}
