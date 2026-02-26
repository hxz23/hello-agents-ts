import { z } from 'zod';

/**
 * 工具执行参数（支持键值对格式）
 */
export type ToolParams = Record<string, any>;

/**
 * 工具执行响应（标准化格式）
 */
export interface ToolResult {
  success: boolean;
  data: any;
  error?: {
    message: string;
    stack?: string;
    issues?: z.ZodIssue[]; // 新增：Zod 校验错误详情
  };
  metadata?: {
    executionTimeMs: number;
    toolName: string;
  };
}
