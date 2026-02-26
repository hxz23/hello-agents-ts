import * as os from 'os'; // Node.js 环境变量依赖（浏览器环境需替换为自定义 env 读取逻辑）

/**
 * HelloAgents 核心配置类
 * 对应 Python 版本的 Config(BaseModel)，保持字段/默认值/功能完全对齐
 */
export class Config {
  // ====================== LLM 配置 ======================
  default_model: string = 'gpt-3.5-turbo';
  default_provider: string = 'openai';
  temperature: number = 0.7;
  max_tokens: number | null = null;

  // ====================== 系统配置 ======================
  debug: boolean = false;
  log_level: string = 'INFO';

  // ====================== 历史管理配置（向后兼容） ======================
  max_history_length: number = 100;

  // ====================== 上下文工程配置 ======================
  context_window: number = 128000; // 上下文窗口大小（tokens）
  compression_threshold: number = 0.8; // 压缩阈值（0.8 = 80%时触发压缩）
  min_retain_rounds: number = 10; // 压缩时保留的最小完整轮次数
  enable_smart_compression: boolean = false; // 是否启用智能摘要（需要额外LLM调用）

  // ====================== 智能摘要配置 ======================
  summary_llm_provider: string = 'deepseek'; // 摘要专用 LLM 提供商
  summary_llm_model: string = 'deepseek-chat'; // 摘要专用 LLM 模型
  summary_max_tokens: number = 800; // 摘要最大 Token 数
  summary_temperature: number = 0.3; // 摘要生成温度（更确定性）

  // ====================== 工具输出截断配置 ======================
  tool_output_max_lines: number = 2000; // 工具输出最大行数
  tool_output_max_bytes: number = 51200; // 工具输出最大字节数（50KB）
  tool_output_dir: string = 'tool-output'; // 完整输出保存目录
  tool_output_truncate_direction: string = 'head'; // 截断方向：head/tail/head_tail

  // ====================== 可观测性配置 ======================
  trace_enabled: boolean = true; // 是否启用 Trace 记录
  trace_dir: string = 'memory/traces'; // Trace 文件保存目录
  trace_sanitize: boolean = true; // 是否脱敏敏感信息
  trace_html_include_raw_response: boolean = false; // HTML 是否包含原始响应

  // ====================== Skills 知识外化配置 ======================
  skills_enabled: boolean = true; // 是否启用 Skills 系统
  skills_dir: string = 'skills'; // Skills 目录路径
  skills_auto_register: boolean = true; // 是否自动注册 SkillTool

  // ====================== 熔断器配置 ======================
  circuit_enabled: boolean = true; // 是否启用熔断器
  circuit_failure_threshold: number = 3; // 连续失败多少次后熔断
  circuit_recovery_timeout: number = 300; // 熔断后恢复时间（秒）

  // ====================== 会话持久化配置 ======================
  session_enabled: boolean = true; // 是否启用会话持久化
  session_dir: string = 'memory/sessions'; // 会话文件保存目录
  auto_save_enabled: boolean = false; // 是否启用自动保存
  auto_save_interval: number = 10; // 自动保存间隔（每N条消息）

  // ====================== 子代理机制配置 ======================
  subagent_enabled: boolean = true; // 是否启用子代理机制
  subagent_max_steps: number = 15; // 子代理默认最大步数
  subagent_use_light_llm: boolean = false; // 是否使用轻量模型（默认关闭，避免破坏现有行为）
  subagent_light_llm_provider: string = 'deepseek'; // 轻量模型提供商
  subagent_light_llm_model: string = 'deepseek-chat'; // 轻量模型名称

  // ====================== TodoWrite 进度管理配置 ======================
  todowrite_enabled: boolean = true; // 是否启用 TodoWrite 工具
  todowrite_persistence_dir: string = 'memory/todos'; // 任务列表持久化目录

  // ====================== DevLog 开发日志配置 ======================
  devlog_enabled: boolean = true; // 是否启用 DevLog 工具
  devlog_persistence_dir: string = 'memory/devlogs'; // 开发日志持久化目录

  // ====================== 异步生命周期配置 ======================
  async_enabled: boolean = true; // 是否启用异步执行
  max_concurrent_tools: number = 3; // 最大并发工具数
  hook_timeout_seconds: number = 5.0; // 生命周期钩子超时时间（秒）
  llm_async_timeout: number = 120; // LLM 异步调用超时时间（秒）
  tool_async_timeout: number = 30; // 工具异步调用超时时间（秒）

  // ====================== 流式输出配置 ======================
  stream_enabled: boolean = true; // 是否启用流式输出
  stream_buffer_size: number = 100; // 流式缓冲区大小
  stream_include_thinking: boolean = true; // 是否包含思考过程
  stream_include_tool_calls: boolean = true; // 是否包含工具调用

  /**
   * 构造函数：支持传入自定义配置覆盖默认值
   * @param customConfig 自定义配置（可选，按需覆盖）
   */
  constructor(customConfig: Partial<Config> = {}) {
    // 将自定义配置合并到实例（覆盖默认值）
    Object.assign(this, customConfig);
  }

  /**
   * 静态方法：从环境变量创建配置（对应 Python 的 from_env 方法）
   * Node.js 环境：使用 process.env；浏览器环境需替换为 window.env 等自定义逻辑
   */
  static from_env(): Config {
    // 读取环境变量（兼容 undefined，提供默认值）
    const getEnv = (key: string, defaultValue: string): string => {
      return process.env[key] || defaultValue;
    };

    return new Config({
      debug: getEnv('DEBUG', 'false').toLowerCase() === 'true',
      log_level: getEnv('LOG_LEVEL', 'INFO'),
      temperature: parseFloat(getEnv('TEMPERATURE', '0.7')),
      max_tokens: process.env.MAX_TOKENS ? parseInt(process.env.MAX_TOKENS, 10) : null,
    });
  }

  /**
   * 转换为纯字典（对应 Python 的 to_dict 方法）
   * @returns 配置键值对字典
   */
  to_dict(): Record<string, any> {
    // 深拷贝避免引用问题，只保留可枚举属性
    return JSON.parse(JSON.stringify(this));
  }

  // ================ 可选扩展：增强类型安全（推荐） ================
  /**
   * 验证配置合法性（比如截断方向只能是指定值）
   */
  validate(): void {
    const validTruncateDirections = ['head', 'tail', 'head_tail'];
    if (!validTruncateDirections.includes(this.tool_output_truncate_direction)) {
      throw new Error(
        `tool_output_truncate_direction 只能是 ${validTruncateDirections.join('/')}，当前值：${this.tool_output_truncate_direction}`
      );
    }

    const validLogLevels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
    if (!validLogLevels.includes(this.log_level.toUpperCase())) {
      throw new Error(`log_level 只能是 ${validLogLevels.join('/')}，当前值：${this.log_level}`);
    }

    if (this.temperature < 0 || this.temperature > 2) {
      throw new Error(`temperature 必须在 0-2 之间，当前值：${this.temperature}`);
    }
  }
}
