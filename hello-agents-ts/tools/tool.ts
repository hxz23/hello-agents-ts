import { ToolParams, ToolResult } from '../tools/types';
import z from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';

/**
 * 所有工具的基类（集成 Zod 参数校验）
 * @template T - 参数类型（由 Zod Schema 推导）
 */

export abstract class Tool<T extends ToolParams> {
  /** 工具唯一名称（必须唯一） */
  abstract name: string;
  /** 工具描述（用于 LLM 理解工具用途） */
  abstract description: string;
  /** Zod Schema：参数校验规则（可选，未定义则跳过校验） */
  abstract schema?: z.ZodSchema<T>;

  /**
   * 工具核心执行逻辑（子类必须实现）
   * @param params 工具执行参数（已通过 Zod 校验）
   * @returns 执行结果
   */
  protected abstract _call(params: T): Promise<ToolResult>;

  /**
   * 统一的工具调用入口（封装校验、计时、错误处理）
   * @param params 工具执行参数
   * @returns 标准化结果
   */
  async call(params: ToolParams): Promise<ToolResult> {
    const startTime = Date.now();

    // 第一步：Zod 参数校验
    let validatedParams: T;
    if (this.schema) {
      const validation = this.schema.safeParse(params);
      if (!validation.success) {
        return {
          success: false,
          data: null,
          error: {
            message: `参数校验失败：${validation.error.message}`,
            issues: validation.error.issues, // 携带详细的校验错误
          },
          metadata: {
            executionTimeMs: Date.now() - startTime,
            toolName: this.name,
          },
        };
      }
      validatedParams = validation.data;
    } else {
      // 未定义 Schema，直接使用原始参数（兼容旧工具）
      validatedParams = params as T;
    }

    // 第二步：执行工具核心逻辑
    try {
      const result = await this._call(validatedParams);
      // 补充元数据
      result.metadata = {
        ...result.metadata,
        executionTimeMs: Date.now() - startTime,
        toolName: this.name,
      };
      return result;
    } catch (error) {
      return {
        success: false,
        data: null,
        error: {
          message: (error as Error).message,
          stack: (error as Error).stack,
        },
        metadata: {
          executionTimeMs: Date.now() - startTime,
          toolName: this.name,
        },
      };
    }
  }

  /**
   * 获取工具的格式化描述（包含参数说明，用于构建 LLM Prompt）
  /**
   * 获取工具的格式化描述（包含参数说明，用于构建 LLM Prompt）
   */
  getDescription(): string {
    // 基础描述
    let desc = `工具名称：${this.name}\n工具描述：${this.description}`;

    // 从 Zod Schema 提取参数说明
    if (this.schema) {
      desc += '\n\n参数说明：';
      console.log(JSON.stringify(this.schema.toJSONSchema(), null, 2));

      desc += this.schema.toJSONSchema() || '无参数描述';
    } else {
      desc += '\n\n参数说明：无参数约束';
    }

    return desc;
  }
}
