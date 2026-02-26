import { Tool } from '../tool';
import { ToolResult } from '../types';
import z from 'zod';

// 1. 定义 Zod Schema（参数校验规则）
const MathToolSchema = z
  .object({
    expression: z
      .string()
      .describe('数学表达式，仅支持四则运算')
      .regex(/^[\d\+\-\*\/\(\)\. ]+$/, '表达式仅允许数字、四则运算和括号'),
    precision: z.number().describe('结果小数位数').int().min(0).max(10).optional().default(2),
  })
  .describe('数学计算工具参数');

// 2. 自动推导参数类型（无需手动定义 interface）
type MathToolParams = z.infer<typeof MathToolSchema>;

// 3. 实现工具
export class MathTool extends Tool<MathToolParams> {
  name = 'math_tool';
  description = '用于安全的数学计算';
  schema = MathToolSchema; // 绑定校验规则

  // 核心执行逻辑（参数已通过校验）
  protected async _call(params: MathToolParams): Promise<ToolResult> {
    const { expression, precision } = params;
    try {
      const result = eval(expression);

      return {
        success: true,
        data: { expression, result: Number(result.toFixed(precision)) },
      };
    } catch (e) {
      return {
        success: false,
        data: null,
        error: { message: `计算失败：${(e as Error).message}` },
      };
    }
  }
}
