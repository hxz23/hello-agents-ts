import { HistoryManager } from '../context/history';
import { TraceLogger } from '../observabillity/trace-logger';
import { ToolRegistry } from '../tools/tool_registry';
import { Config } from './config';
import { HelloAgentsLLM } from './llm';
import { AgentEvent, EventType, EventTypes, LifecycleHook } from './lifecycle';
import { Message } from './message';

export abstract class Agent {
  name: string;
  llm: HelloAgentsLLM;
  systemPrompt?: string;
  config: Config;
  toolRegister: ToolRegistry;

  historyManager: HistoryManager;
  logger?: TraceLogger;

  // 集成能力：
  // - HistoryManager: 历史管理与压缩
  // - ObservationTruncator: 工具输出截断
  // - TraceLogger: 可观测性（JSONL + HTML）
  // - ToolRegistry: 工具管理（可选）
  // - SkillLoader: 知识外化（可选）

  constructor(
    name: string,
    llm: HelloAgentsLLM,
    systemPrompt?: string,
    config?: Config,
    toolRegister?: ToolRegistry
  ) {
    this.name = name;
    this.llm = llm;
    this.systemPrompt = systemPrompt;
    this.config = config || new Config();
    this.toolRegister = toolRegister || new ToolRegistry();

    this.historyManager = new HistoryManager(10, 0.8);

    if (this.config.trace_enabled) {
      this.logger = new TraceLogger();
    }
  }

  abstract executeRun(input_text: string): Promise<string>;

  async run(
    input: string,
    onStart?: LifecycleHook,
    onStep?: LifecycleHook,
    onFinish?: LifecycleHook,
    onError?: LifecycleHook
  ): Promise<string> {
    // 触发开始事件
    await this.#emitEvent(EventTypes.AGENT_START, { input });

    try {
      const result = await this.executeRun(input);

      // 触发完成事件
      await this.#emitEvent(EventTypes.AGENT_FINISH, { result });

      return result;
    } catch (error) {
      await this.#emitEvent(EventTypes.AGENT_ERROR, { error });

      return Promise.reject(error);
    }
  }

  // 触发事件并调用所有生命周期钩子
  async #emitEvent(
    eventType: EventType,
    data: Record<string, any> = {},
    hook?: LifecycleHook
  ): Promise<void> {
    const event: AgentEvent = {
      type: eventType,
      timestamp: Date.now(),
      agentName: this.name,
      data,
    };

    // 调用生命周期钩子
    if (hook) {
      await hook(event);
    }

    // // 记录到 TraceLogger
    // if (this.#logger) {
    //   this.#logger.log(event);
    // }
  }

  // history
  addMessage(message: Message) {
    this.historyManager.append(message);
  }
}
