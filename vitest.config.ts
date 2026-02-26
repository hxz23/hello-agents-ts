// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'], // 测试文件匹配规则
    exclude: ['node_modules'],
    environment: 'node', // 测试环境（Node.js）
    globals: true, // 启用全局 API（如 describe/test/expect，无需手动导入）
    silent: false,
    // 可选：启用详细报告（显示更多测试信息）
    reporters: ['verbose'],
    coverage: {
      reporter: ['text', 'html'], // 覆盖率报告格式
      exclude: ['node_modules', 'vitest.config.ts'],
    },
  },
});
