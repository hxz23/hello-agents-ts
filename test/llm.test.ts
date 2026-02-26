import { SimpleAgent } from '../hello-agents-ts/agents/simple-agent';
import { Config } from '../hello-agents-ts/core/config';
import { HelloAgentsLLM } from '../hello-agents-ts/core/llm';
import { ENV } from '../hello-agents-ts/env';
import { MathTool } from '../hello-agents-ts/tools/builtin/math_tool';
import { StockInfoTool } from '../hello-agents-ts/tools/builtin/stock_info';
import { WeatherTool } from '../hello-agents-ts/tools/builtin/weather_tool';
import { ToolRegistry } from '../hello-agents-ts/tools/tool_registry';
describe('HelloAgents', () => {
  // 给 Agent 测试设置 2 分钟超时（LLM 交互通常耗时较长）
  test('should have a run method', async () => {
    const env = ENV;
    const client = new HelloAgentsLLM({
      model: env.DEFAULT_MODEL,
      apiKey: env.OPENAI_API_KEY,
      baseUrl: env.OPENAI_BASE_URL,
    });

    const toolRegister = new ToolRegistry();
    toolRegister.registerTool(new MathTool());
    toolRegister.registerTool(new WeatherTool());
    toolRegister.registerTool(new StockInfoTool());

    const agent = new SimpleAgent('test-agent', client, '', new Config(), toolRegister);
    const response = await agent.run('获取股票信息 600666.SH');
    console.log(response);
    expect(response).toBeDefined();
  }, 120000);

  test('tool', async () => {
    const mathTool = new MathTool();
    const response = await mathTool.call({
      expression: '2 + 3',
      precision: 2,
    });
    console.log(response.data?.result);

    console.log(mathTool.getDescription());
    expect(response).toBeDefined();
  });
});
