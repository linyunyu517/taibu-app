/**
 * DeepSeek SSE Stream Parser
 *
 * 处理流式响应，支持 thinking_mode 的 reasoning_content 字段
 * 以及 tool_calls 的分片合并（delta.tool_calls 跨 chunk 累加）
 */
import type { StreamChunk, ToolCall } from '../types';

interface PartialToolCall {
  index: number;
  id: string;
  function: { name: string; arguments: string };
}

export class StreamParser {
  private buffer = '';
  private partialToolCalls: Map<number, PartialToolCall> = new Map();
  private currentReasoning = '';
  private currentContent = '';

  /** 喂入新数据，产出已完成的 chunk */
  feed(chunk: string): StreamChunk[] {
    this.buffer += chunk;
    const results: StreamChunk[] = [];
    const lines = this.buffer.split('\n');

    // 最后一个可能是未完成的 data:，保留
    this.buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === 'data: [DONE]') continue;
      if (!trimmed.startsWith('data: ')) continue;

      try {
        const json = JSON.parse(trimmed.slice(6));
        const parsed = this.parseDelta(json);
        if (parsed) results.push(parsed);
      } catch {
        // 跳过非 JSON 行（如 keep-alive）
      }
    }

    return results;
  }

  private parseDelta(json: any): StreamChunk | null {
    const choices = json?.choices;
    if (!choices?.length) return null;

    const delta = choices[0].delta || {};
    const finishReason = choices[0].finish_reason;

    // 1) reasoning_content (thinking_mode)
    if (delta.reasoning_content) {
      this.currentReasoning += delta.reasoning_content;
      return {
        type: 'reasoning',
        reasoningContent: delta.reasoning_content,
      };
    }

    // 2) tool_calls
    if (delta.tool_calls) {
      for (const tc of delta.tool_calls) {
        const idx = tc.index ?? 0;
        let existing = this.partialToolCalls.get(idx);

        if (!existing) {
          existing = {
            index: idx,
            id: tc.id || '',
            function: { name: '', arguments: '' },
          };
          this.partialToolCalls.set(idx, existing);
        }

        if (tc.id) existing.id = tc.id;
        if (tc.function?.name) existing.function.name += tc.function.name;
        if (tc.function?.arguments) existing.function.arguments += tc.function.arguments;
      }
    }

    // 3) content (text)
    if (delta.content) {
      this.currentContent += delta.content;
      return {
        type: 'chunk',
        content: delta.content,
      };
    }

    // 4) finish - 返回完整的 tool_calls
    if (finishReason === 'tool_calls') {
      const toolCalls: ToolCall[] = [];
      const sorted = [...this.partialToolCalls.values()].sort((a, b) => a.index - b.index);
      for (const ptc of sorted) {
        toolCalls.push({
          id: ptc.id,
          type: 'function',
          function: {
            name: ptc.function.name,
            arguments: ptc.function.arguments,
          },
        });
      }
      this.partialToolCalls.clear();
      this.currentReasoning = '';
      this.currentContent = '';
      return { type: 'tool_call', toolCalls };
    }

    if (finishReason === 'stop') {
      const result: StreamChunk = { type: 'done' };
      if (this.currentReasoning) {
        result.reasoningContent = this.currentReasoning;
      }
      this.currentReasoning = '';
      this.currentContent = '';
      this.partialToolCalls.clear();
      return result;
    }

    return null;
  }

  /** 重置解析器状态 */
  reset() {
    this.buffer = '';
    this.partialToolCalls.clear();
    this.currentReasoning = '';
    this.currentContent = '';
  }
}
