// 事件类型定义
export type EventType =
  // Agent 级别事件
  | 'agent_start' // Agent 开始执行
  | 'agent_finish' // Agent 执行完成
  | 'agent_error' // Agent 执行错误

  // 步骤级别事件
  | 'step_start' // 推理步骤开始
  | 'step_finish' // 推理步骤完成

  // LLM 调用事件
  | 'llm_start' // LLM 调用开始
  | 'llm_chunk' // LLM 流式输出片段
  | 'llm_finish' // LLM 调用完成

  // 工具调用事件
  | 'tool_call' // 工具调用开始
  | 'tool_result' // 工具调用结果
  | 'tool_error' // 工具调用错误

  // 特殊事件
  | 'thinking' // 推理过程（o1/deepseek-reasoner）
  | 'reflection' // 反思过程
  | 'plan'; // 计划生成

// 事件类型常量对象（方便使用）
export const EventTypes = {
  // Agent 级别事件
  AGENT_START: 'agent_start',
  AGENT_FINISH: 'agent_finish',
  AGENT_ERROR: 'agent_error',

  // 步骤级别事件
  STEP_START: 'step_start',
  STEP_FINISH: 'step_finish',

  // LLM 调用事件
  LLM_START: 'llm_start',
  LLM_CHUNK: 'llm_chunk',
  LLM_FINISH: 'llm_finish',

  // 工具调用事件
  TOOL_CALL: 'tool_call',
  TOOL_RESULT: 'tool_result',
  TOOL_ERROR: 'tool_error',

  // 特殊事件
  THINKING: 'thinking',
  REFLECTION: 'reflection',
  PLAN: 'plan',
} as const;

// 事件数据接口
export interface AgentEventData {
  [key: string]: any;
}

export interface AgentEvent {
  type: EventType;
  timestamp: number;
  agentName: string;
  data: AgentEventData;
}

export type LifecycleHook = ((event: AgentEvent) => Promise<void>) | undefined;
