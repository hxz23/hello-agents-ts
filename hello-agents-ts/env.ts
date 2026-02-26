import dotenv from 'dotenv';
import z from 'zod'; // 可选：用于运行时校验
import { resolve } from 'path';

// 1. 加载对应环境的 env 文件（优先级：环境变量 > 特定环境文件 > 基础文件）
const env = process.env.NODE_ENV || 'development';
dotenv.config({ path: resolve(__dirname, `../.env.${env}`) });
dotenv.config({ path: resolve(__dirname, '../.env') }); // 基础配置兜底

// 2. 定义环境变量类型（TS 编译时约束）
export type Env = {
  // LLM 配置
  OPENAI_API_KEY: string;
  OPENAI_BASE_URL: string;
  DEFAULT_MODEL: string;
};

// 3. 运行时校验（可选但推荐，避免漏填变量）
const envSchema = z.object({
  OPENAI_API_KEY: z.string().min(1, 'OPENAI_API_KEY 不能为空'),
  OPENAI_BASE_URL: z.url('OPENAI_BASE_URL 必须是合法 URL'),
  DEFAULT_MODEL: z.string().default('gpt-3.5-turbo'),
});

// 4. 解析并导出环境变量（带校验）
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('❌ 环境变量校验失败：', parsed.error.format());
  process.exit(1); // 校验失败退出进程
}

export const ENV: Env = parsed.data;
