import { Tool } from '../tool';
import { ToolResult } from '../types';
import z from 'zod';

// 1. 定义 Zod Schema（参数校验规则）
const StockInfoSchema = z
  .object({
    symbol: z
      .string()
      .describe('股票代码，例如：600519.SH（茅台）')
      .optional()
      .default('600519.SH'),
    market: z
      .string()
      .describe('市场类型，可选值：SH（上证）、SZ（深证）、HK（港股）、US（美股）')
      .optional()
      .default('SH'),
  })
  .describe('股票信息查询工具参数');

// 2. 自动推导参数类型（无需手动定义 interface）
type StockInfoParams = z.infer<typeof StockInfoSchema>;

// 3. 实现工具
export class StockInfoTool extends Tool<StockInfoParams> {
  name = 'stock_info';
  description = '用于查询股票实时信息，默认返回茅台（600519.SH）的股票信息';
  schema = StockInfoSchema; // 绑定校验规则

  // 核心执行逻辑（参数已通过校验）
  protected async _call(params: StockInfoParams): Promise<ToolResult> {
    const { symbol = '600519.SH', market = 'SH' } = params;

    try {
      // 模拟股票数据（实际项目中可以调用真实的股票API）
      const stockData = this.getMockStockData(symbol, market);

      return {
        success: true,
        data: stockData,
      };
    } catch (e) {
      return {
        success: false,
        data: null,
        error: { message: `查询失败：${(e as Error).message}` },
      };
    }
  }

  // 模拟股票数据
  private getMockStockData(symbol: string, market: string) {
    // 默认返回茅台的数据
    const defaultData = {
      symbol: '600519.SH',
      name: '贵州茅台',
      price: 1899.0,
      change: 12.5,
      changePercent: 0.66,
      open: 1886.5,
      high: 1905.0,
      low: 1880.0,
      volume: 1256800,
      amount: 2387543200,
      marketCap: 2387500000000,
      pe: 28.5,
      pb: 12.3,
      timestamp: new Date().toISOString(),
      market: 'SH',
    };

    // 根据不同的股票代码返回不同的数据
    const stockMap: Record<string, any> = {
      '600519.SH': defaultData,
      '000858.SZ': {
        symbol: '000858.SZ',
        name: '五粮液',
        price: 168.5,
        change: 2.3,
        changePercent: 1.39,
        open: 166.2,
        high: 169.8,
        low: 165.5,
        volume: 8925000,
        amount: 1503662500,
        marketCap: 789000000000,
        pe: 19.8,
        pb: 6.5,
        timestamp: new Date().toISOString(),
        market: 'SZ',
      },
      '000001.SZ': {
        symbol: '000001.SZ',
        name: '平安银行',
        price: 12.8,
        change: 0.25,
        changePercent: 1.99,
        open: 12.55,
        high: 12.85,
        low: 12.5,
        volume: 56890000,
        amount: 728192000,
        marketCap: 289000000000,
        pe: 5.2,
        pb: 0.8,
        timestamp: new Date().toISOString(),
        market: 'SZ',
      },
    };

    return stockMap[symbol] || defaultData;
  }
}
