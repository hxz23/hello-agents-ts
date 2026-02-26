import { Tool } from '../tool';
import { ToolResult } from '../types';
import z from 'zod';

// 1. 定义 Zod Schema（参数校验规则）
const WeatherToolSchema = z
  .object({
    location: z.string().describe('地点'),
  })
  .describe('天气查询工具参数');

// 2. 自动推导参数类型（无需手动定义 interface）
type WeatherToolParams = z.infer<typeof WeatherToolSchema>;

// 3. 实现工具
export class WeatherTool extends Tool<WeatherToolParams> {
  name = 'weather_tool';
  description = '用于获取天气信息';
  schema = WeatherToolSchema; // 绑定校验规则

  // 核心执行逻辑（参数已通过校验）
  protected async _call(params: WeatherToolParams): Promise<ToolResult> {
    const { location } = params;

    return {
      success: true,
      data: { location, weather: '晴' },
    };
  }
}
