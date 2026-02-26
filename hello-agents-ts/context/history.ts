import { Message } from '../core/message';

export class HistoryManager {
  min_retain_round: number;
  compression_threshold: number;

  #history: Message[];

  constructor(min_retain_round = 10, compression_threshold = 0.8) {
    this.min_retain_round = min_retain_round;
    this.compression_threshold = compression_threshold;
    this.#history = [];
  }

  append(message: Message) {
    this.#history.push(message);
  }

  getHistory() {
    return this.#history;
  }

  clear() {
    this.#history = [];
  }

  estimateRounds(): number {
    //     """预估完整轮次数

    // 一轮定义：1 user 消息 + N 条 assistant/tool/summary 消息

    // Returns:
    //     完整轮次数
    // """
    let rounds = 0;
    let i = 0;
    while (i < this.#history.length) {
      if (this.#history[i].role === 'user') {
        rounds += 1;
      }
      i += 1;
    }
    return rounds;
  }

  findRoundBoundaries(): number[] {
    //     """查找完整轮的边界索引

    // 一轮定义：1 user 消息 + N 条 assistant/tool/summary 消息

    // Returns:
    //     包含每轮开始索引的列表
    // """
    const boundaries: number[] = [];
    let i = 0;
    while (i < this.#history.length) {
      if (this.#history[i].role === 'user') {
        boundaries.push(i);
      }
      i += 1;
    }
    return boundaries;
  }

  compress() {
    const rounds = this.estimateRounds();
    if (rounds <= this.min_retain_round) {
      return;
    }
    const boundaries = this.findRoundBoundaries();
    if (boundaries.length < rounds) {
      return;
    }

    if (boundaries.length <= this.min_retain_round) {
      return;
    }
    const keep_from_index = boundaries[boundaries.length - this.min_retain_round];
    // # 生成 summary 消息
    const summary_msg: Message = this.#compressSummary(this.#history.slice(0, keep_from_index));

    // # 替换历史：summary + 保留的最近轮次
    this.#history = [summary_msg, ...this.#history.slice(keep_from_index, this.#history.length)];
  }

  #compressSummary(message: Message[]): Message {
    return {
      content: `## Archived Session Summary\n${message.map((m) => m.content).join('\n')}`,
      role: 'summary',
      metadata: { compressed_at: new Date().toISOString() },
    };
  }
}
