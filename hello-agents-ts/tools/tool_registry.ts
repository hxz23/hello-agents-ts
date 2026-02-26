import { Tool } from './tool';
import { ToolParams, ToolResult } from './types';

export class ToolRegistry {
  private tools = new Map<string, Tool<any>>();

  // 注册工具
  registerTool(tool: Tool<any>): void {
    if (this.tools.has(tool.name)) {
      console.warn(`⚠️ 工具 ${tool.name} 已存在，将被覆盖`);
    }
    this.tools.set(tool.name, tool);
  }

  // 批量注册
  registerTools(tools: Tool<any>[]): void {
    tools.forEach((t) => this.registerTool(t));
  }

  // 执行工具（自动触发参数校验）
  async execute(toolName: string, params: ToolParams): Promise<ToolResult> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      return {
        success: false,
        data: null,
        error: { message: `工具 ${toolName} 未找到` },
        metadata: { executionTimeMs: 0, toolName },
      };
    }
    // 调用工具的 call 方法（内置校验）
    return tool.call(params);
  }

  // 获取所有工具描述（用于 LLM Prompt）
  getToolsDescription(): string {
    return Array.from(this.tools.values())
      .map((t) => t.getDescription())
      .join('\n\n');
  }

  // 列出所有工具名称
  listTools(): Tool<any>[] {
    return Array.from(this.tools.values());
  }

  // 获取工具实例
  getTool(name: string): Tool<any> | undefined {
    return this.tools.get(name);
  }

  // 检查工具是否存在
  hasTool(name: string): boolean {
    return this.tools.has(name);
  }

  // 清空所有工具
  clear(): void {
    this.tools.clear();
  }

  // 获取已注册工具数量
  size(): number {
    return this.tools.size;
  }
}

// 创建全局单例实例
export const globalToolRegistry = new ToolRegistry();
