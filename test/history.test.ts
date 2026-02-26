import { HistoryManager } from '../hello-agents-ts/context/history';
import { Message } from '../hello-agents-ts/core/message';

describe('HistoryManager', () => {
  const historyManager = new HistoryManager();

  beforeEach(() => {
    historyManager.clear();
  });

  test('add user message', async () => {
    historyManager.append({
      role: 'user',
      content: '你好',
    });

    expect(historyManager.getHistory().length).toBe(1);
  });

  test('add round message', async () => {
    const msgList: Message[] = [
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
    ];

    msgList.forEach((msg) => historyManager.append(msg));

    expect(historyManager.estimateRounds()).toBe(1);
  });

  test('add round message multiple times', async () => {
    const msgList: Message[] = [
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'tool',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
    ];

    msgList.forEach((msg) => historyManager.append(msg));

    expect(historyManager.estimateRounds()).toBe(4);
  });

  test('boundary indices', async () => {
    const msgList: Message[] = [
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'tool',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
    ];

    msgList.forEach((msg) => historyManager.append(msg));

    expect(historyManager.findRoundBoundaries()).toEqual([0, 3, 5, 7]);
  });

  test('boundary compress', async () => {
    const historyManager = new HistoryManager(2, 0.5);

    const msgList: Message[] = [
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'tool',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
      {
        role: 'user',
        content: '你好',
      },
      {
        role: 'assistant',
        content: '你好！有什么我可以帮助你的吗？',
      },
    ];

    msgList.forEach((msg) => historyManager.append(msg));

    expect(historyManager.findRoundBoundaries()).toEqual([0, 3, 5, 7]);

    historyManager.compress();
    expect(historyManager.findRoundBoundaries()).toEqual([1, 3]);

    expect(historyManager.estimateRounds()).toBe(2);
  });
});
