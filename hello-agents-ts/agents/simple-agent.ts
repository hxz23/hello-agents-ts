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
    let final_response = '';

    while (cur_iteration < this.maxToolIterations) {
      cur_iteration++;
      try {
        const llmResponse = await this.llm.invokeWithTools(
          messages,
          this.toolRegister?.listTools() || [],
          'auto'
        );

        const response_choices = llmResponse.choices[0];
        const response_message = response_choices.message;
        console.log(llmResponse.choices[0]);

        this.logger?.log(
          'model_output',
          {
            content: response_message.content,
            tool_calls: response_message.tool_calls,
          },
          cur_iteration
        );

        const tool_calls = response_message.tool_calls || [];
        if (tool_calls.length == 0) {
          final_response = response_message.content || '抱歉，我无法回答这个问题。';
          break;
        }

        for (const tool_call of tool_calls) {
          // # 将助手消息添加到历史
          messages.push({
            role: 'assistant',
            content: response_message.content || '',
            tool_calls: [
              {
                id: tool_call.id,
                type: tool_call.type,
                function: {
                  name: tool_call.function.name,
                  arguments: tool_call.function.arguments,
                },
              },
            ],
          });
        }

        // # 执行所有工具调用

        for (const tool_call of tool_calls) {
          const tool_name = tool_call.function.name;
          const tool_call_id = tool_call.id;

          try {
            const tool_args = JSON.parse(tool_call.function.arguments);
            this.logger?.log(
              'tool_call',
              {
                tool_name,
                tool_call_id,
                arguments: tool_args,
              },
              cur_iteration
            );

            const tool_result = await this.executeToolCall(tool_name, tool_args);

            this.logger?.log(
              'tool_result',
              {
                tool_name,
                tool_call_id,
                result: tool_result,
              },
              cur_iteration
            );

            messages.push({
              role: 'tool',
              tool_call_id: tool_call_id,
              content: tool_result,
            });
          } catch (error) {
            console.log(error);

            messages.push({
              role: 'tool',
              tool_call_id: tool_call_id,
              content: `错误：参数格式不正确 - ${error instanceof Error ? error.message : String(error)}`,
            });
            continue;
          }
        }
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

    // 如果超过最大迭代次数，获取最后一次回答

    if (cur_iteration >= this.maxToolIterations && final_response == '') {
      const llm_response = await this.llm.invoke(messages);
      final_response = llm_response.content || '抱歉，我无法回答这个问题。';
    }

    this.addMessage({
      role: 'user',
      content: input_text,
    });
    this.addMessage({
      role: 'assistant',
      content: final_response,
    });

    this.logger?.log('session_end', {
      agent_name: this.name,
      agent_type: this.constructor.name,
      duration: Date.now() - session_start_time,
      final_response,
      status: 'success',
      total_steps: cur_iteration,
    });
    return final_response;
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
    for (const msg of this.historyManager.getHistory()) {
      messages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    // 添加用户问题
    messages.push({
      role: 'user',
      content: input_text,
    });

    return messages;
  }
}
