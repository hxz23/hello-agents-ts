import { Config } from '../core/config';
import { HelloAgentsLLM } from '../core/llm';
import { Message } from '../core/message';
import { ToolRegistry } from '../tools/tool_registry';

interface AgentOptions {
  name: string;
  llm: HelloAgentsLLM;
  system_prompt?: string;
  config?: Config;
  tool_registry?: ToolRegistry;
}

export class SimpleAgent {
  options: AgentOptions;
  enable_tool_calling: boolean;
  max_tool_iterations: number;

  constructor(
    options: AgentOptions,
    enable_tool_calling: boolean = true,
    max_tool_iterations: number = 3
  ) {
    this.options = options;
    this.enable_tool_calling = enable_tool_calling;
    this.max_tool_iterations = max_tool_iterations;
  }

  async run(input_text: string): Promise<string> {
    const session_start_time = Date.now();

    const messages = this.build_messages(input_text);

    const response = await this.options.llm.invoke(messages);

    const session_end_time = Date.now();
    console.log(`Session ${this.options.name} took ${session_end_time - session_start_time}ms`);

    return response.content;
  }

  private build_messages(input_text: string): Message[] {
    const messages: Message[] = [];

    // 添加系统提示词
    if (this.options.system_prompt) {
      messages.push({
        role: 'system',
        content: this.options.system_prompt,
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
