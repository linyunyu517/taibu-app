/**
 * DeepSeek API 流式调用客户端
 * 支持 thinking_mode + function calling
 */
import type { DeepSeekConfig, DeepSeekMessage, StreamChunk, ToolDefinition } from '../types';
import { StreamParser } from './streamParser';

export async function* streamChat(
  config: DeepSeekConfig,
  systemPrompt: string,
  messages: DeepSeekMessage[],
  tools: ToolDefinition[],
): AsyncGenerator<StreamChunk> {
  const parser = new StreamParser();

  const body: any = {
    model: config.model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    stream: true,
    max_tokens: config.maxTokens,
  };

  // 有条件地添加 tools（空数组不发送）
  if (tools.length > 0) {
    body.tools = tools.map((t) => ({
      type: 'function',
      function: {
        name: t.name,
        description: t.description,
        parameters: t.inputSchema,
      },
    }));
    body.tool_choice = 'auto';
  }

  // thinking_mode — 遵照 DeepSeek API 规范
  if (config.thinkingMode) {
    body.thinking = { type: 'enabled' };
    body.reasoning_effort = config.reasoningEffort;
    // thinking_mode 下 temperature 无效，不发送
  } else {
    body.temperature = config.temperature;
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
      Accept: 'text/event-stream',
      'Cache-Control': 'no-cache',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown error');
    yield { type: 'error', error: `API Error ${response.status}: ${errText}` };
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    yield { type: 'error', error: 'Response body is not readable' };
    return;
  }

  const decoder = new TextDecoder();
  let done = false;

  while (!done) {
    const res = await reader.read();
    done = res.done;

    if (res.value) {
      const text = decoder.decode(res.value, { stream: !done });
      const chunks = parser.feed(text);
      for (const chunk of chunks) {
        yield chunk;
      }
    }
  }

  // 确保最后的 done chunk 发出
  const remaining = parser.feed('\n');
  for (const chunk of remaining) {
    yield chunk;
  }

  // 如果 parser 没有发出 done，手动发一个
  if (!remaining.some((c) => c.type === 'done')) {
    yield { type: 'done' };
  }
}

/**
 * 非流式调用（用于重试/降级）
 */
export async function chatOnce(
  config: DeepSeekConfig,
  systemPrompt: string,
  messages: DeepSeekMessage[],
  tools: ToolDefinition[],
): Promise<{ content: string; toolCalls?: any[] }> {
  const body: any = {
    model: config.model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    stream: false,
    max_tokens: config.maxTokens,
  };

  // 有条件地添加 tools
  if (tools.length > 0) {
    body.tools = tools.map((t) => ({
      type: 'function',
      function: {
        name: t.name,
        description: t.description,
        parameters: t.inputSchema,
      },
    }));
    body.tool_choice = 'auto';
  }

  // thinking_mode — 遵照 DeepSeek API 规范
  if (config.thinkingMode) {
    body.thinking = { type: 'enabled' };
    body.reasoning_effort = config.reasoningEffort;
  } else {
    body.temperature = config.temperature;
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown error');
    throw new Error(`API Error ${response.status}: ${errText}`);
  }

  const json = await response.json();
  const choice = json.choices?.[0]?.message;

  return {
    content: choice?.content || '',
    toolCalls: choice?.tool_calls,
  };
}
