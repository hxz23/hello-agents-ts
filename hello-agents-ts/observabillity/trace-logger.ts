// """双格式 Trace Logger

// 特性：
// - JSONL 流式写入（实时追加）
// - HTML 增量渲染（实时可查看）
// - 自动脱敏（API Key、路径）
// - 内置统计面板（Token、工具调用、错误）

// 使用示例：
//     logger = TraceLogger(output_dir="memory/traces")
//     logger.log_event("session_start", {"agent_name": "MyAgent"})
//     logger.log_event("tool_call", {"tool_name": "Calculator"}, step=1)
//     logger.finalize()  # 生成最终 HTML
// """
export class TraceLogger {
  #sessionID: string;

  constructor() {
    this.#sessionID = this.#generateSessionID();
  }

  #generateSessionID(): string {
    //     """生成会话 ID

    // 格式: s-YYYYMMDD-HHMMSS-xxxx
    // 示例: s-20250118-143052-a3f2
    // """
    const now = new Date();
    const yyyymmdd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const hhmmss = now.toTimeString().slice(0, 8).replace(/:/g, '');
    const rand = Math.random().toString(36).substring(2, 6);
    return `s-${yyyymmdd}-${hhmmss}-${rand}`;
  }

  // event: 事件类型（session_start, tool_call, tool_result, etc.）
  //     payload: 事件数据
  //     step: ReAct 循环的步骤序号（可选）
  log(event: string, payload: Record<string, any>, step?: number): void {
    //     """记录事件

    // 参数:
    // - event: 事件类型（如 "session_start", "tool_call"）
    // - payload: 事件数据（JSON 可序列化）
    // """
    const eventData = {
      ts: new Date().toISOString(),
      session_id: this.#sessionID,
      step,
      event,
      payload,
    };

    // console.log(eventData);
    // 彩色格式化输出
    const stepTag = step !== undefined ? ` \x1b[90m[step ${step}]\x1b[0m` : '';
    const header = `\x1b[36m[${event}]\x1b[0m${stepTag}`;
    const tsStr = `\x1b[90m${eventData.ts}\x1b[0m`;
    console.log(`${header}  ${tsStr}\n${JSON.stringify(payload, null, 2)}\n`);
  }
}
