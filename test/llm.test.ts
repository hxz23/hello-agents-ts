import { SimpleAgent } from '../hello-agents-ts/agents/simple-agent';
import { HelloAgentsLLM } from '../hello-agents-ts/core/llm';
import { ENV } from '../hello-agents-ts/env';
import { MathTool } from '../hello-agents-ts/tools/builtin/math_tool';

describe('HelloAgents', () => {
  test('should have a run method', async () => {
    const env = ENV;
    const client = new HelloAgentsLLM({
      model: env.DEFAULT_MODEL,
      apiKey: env.OPENAI_API_KEY,
      baseUrl: env.OPENAI_BASE_URL,
    });
    const agent = new SimpleAgent({
      llm: client,
      name: 'test-agent',
    });
    const response = await agent.run('你好');
    console.log(response);
    expect(response).toBeDefined();
  });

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
