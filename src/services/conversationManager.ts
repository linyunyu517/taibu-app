/**
 * ConversationManager
 *
 * 管理 DeepSeek 对话循环：
 * 1. 构建 API 消息（含 system prompt + thinking_mode 的 reasoning_content 拼接）
 * 2. 流式调用 API（传入 tools 定义以启用 function calling）
 * 3. 解析 StreamChunk → 更新 UI
 * 4. 检测 tool_calls → 执行本地工具 → 回传结果
 * 5. 循环直到 AI 最终回复
 */
import type { DeepSeekConfig, DeepSeekMessage, ChatMessage, StreamChunk, ToolCall } from '../types';
import { streamChat, chatOnce } from './api';
import { executeTool } from './toolExecutor';
import { TOOL_DEFINITIONS } from './tools';
import { SYSTEM_PROMPT } from './systemPrompt';
import { useChatStore, triggerSaveHistory } from '../store/chatStore';

export async function processUserMessage(userText: string, config: DeepSeekConfig) {
  const store = useChatStore.getState();

  // 1) 添加用户消息
  store.addMessage({
    role: 'user',
    content: userText,
  });

  store.setProcessing(true);

  // 2) 开始助手消息占位
  let assistantId = store.addMessage({
    role: 'assistant',
    content: '',
    reasoningContent: '',
    isStreaming: true,
  });

  let fullContent = '';
  let fullReasoning = '';
  let latestToolCalls: ToolCall[] | null = null;

  try {
    // 4) 主循环
    let finished = false;
    let maxIterations = 10; // 防止无限 tool_call 循环

    while (!finished && maxIterations-- > 0) {
      latestToolCalls = null;
      const currentMessages = buildMessageList(config);

      // 5) 流式调用 — 传入 TOOL_DEFINITIONS 启用 function calling
      const stream = streamChat(config, SYSTEM_PROMPT, currentMessages, TOOL_DEFINITIONS);

      for await (const chunk of stream) {
        switch (chunk.type) {
          case 'reasoning':
            fullReasoning += chunk.reasoningContent || '';
            store.updateMessage(assistantId, {
              reasoningContent: fullReasoning,
              isStreaming: true,
            });
            break;

          case 'chunk':
            fullContent += chunk.content || '';
            store.updateMessage(assistantId, {
              content: fullContent,
              isStreaming: true,
            });
            break;

          case 'tool_call':
            latestToolCalls = chunk.toolCalls || null;
            if (latestToolCalls) {
              // 保存 toolCalls 到 assistant 消息（API 要求 tool 消息前必须有带 tool_calls 的 assistant）
              store.updateMessage(assistantId, { toolCalls: latestToolCalls });
              // 在 assistant 内容中显示调用状态（用户可见）
              const toolNames = latestToolCalls.map(tc => tc.function.name).join('、');
              if (!fullContent) {
                fullContent = `正在调用工具：${toolNames}...`;
                store.updateMessage(assistantId, { content: fullContent });
              }
            }
            break;

          case 'error':
            store.updateMessage(assistantId, {
              content: `错误：${chunk.error}`,
              isStreaming: false,
            });
            finished = true;
            break;

          case 'done':
            // 结束流式状态，并检查是否有最终 reasoning
            const updateDone: Partial<ChatMessage> = { isStreaming: false };
            if (chunk.reasoningContent && fullReasoning !== chunk.reasoningContent) {
              fullReasoning = chunk.reasoningContent;
              updateDone.reasoningContent = fullReasoning;
            }
            store.updateMessage(assistantId, updateDone);
            break;
        }
      }

      // 6) 处理 tool_calls
      if (latestToolCalls && latestToolCalls.length > 0) {
        for (const tc of latestToolCalls) {
          const args = JSON.parse(tc.function.arguments || '{}');
          const result = executeTool(tc.function.name, args);

          // 添加工具结果消息
          store.addMessage({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.function.name,
            content: formatToolResult(result),
          });
        }

        // 双重保险：再次保存 toolCalls（确保即便 timing 问题也不丢失）
        store.updateMessage(assistantId, { toolCalls: latestToolCalls! });

        // 本轮工具调用完成，清除 content 准备下一轮 AI 回复
        fullContent = '';
        store.updateMessage(assistantId, {
          content: '',
        });

        // 保存本轮 reasoning 到消息中（如果还没保存过）
        if (fullReasoning) {
          store.updateMessage(assistantId, {
            reasoningContent: fullReasoning,
          });
        }

        // 创建新的 assistant 消息占位（下一轮 AI 回复将写入此消息）
        const newAssistantId = store.addMessage({
          role: 'assistant',
          content: '',
          reasoningContent: '',
          isStreaming: true,
        });
        assistantId = newAssistantId; // ← 关键修复：更新指针

        // 继续循环（下一轮 AI 将收到工具结果并给出总结）
        continue;
      }

      finished = true;
    }
  } catch (err: any) {
    store.updateMessage(assistantId, {
      content: `发生错误：${err.message}`,
      isStreaming: false,
    });
  } finally {
    store.setProcessing(false);
    triggerSaveHistory();
  }
}

/**
 * 构建 DeepSeek API 消息列表
 *
 * 处理 thinking_mode 的 reasoning_content：
 * - 每条 assistant 消息若有关联的 reasoningContent，直接作为 reasoning_content 字段发送
 * - assistant 消息的 tool_calls 必须回传（API 要求）
 */
function buildMessageList(config: DeepSeekConfig): DeepSeekMessage[] {
  const chatMessages = useChatStore.getState().messages;
  const apiMessages: DeepSeekMessage[] = [];

  for (const msg of chatMessages) {
    switch (msg.role) {
      case 'user':
        apiMessages.push({
          role: 'user',
          content: msg.content,
        });
        break;

      case 'assistant':
        const assistantMsg: DeepSeekMessage = {
          role: 'assistant',
          content: msg.content || '',
        };

        // 回传 tool_calls（API 要求）
        if (msg.toolCalls && msg.toolCalls.length > 0) {
          assistantMsg.tool_calls = msg.toolCalls.map(tc => ({
            id: tc.id,
            type: 'function' as const,
            function: {
              name: tc.function.name,
              arguments: tc.function.arguments,
            },
          }));
        }

        // thinking_mode: 每条 assistant 消息直接携带 reasoning_content 字段
        if (config.thinkingMode && msg.reasoningContent) {
          (assistantMsg as any).reasoning_content = msg.reasoningContent;
        }

        apiMessages.push(assistantMsg);
        break;

      case 'tool':
        apiMessages.push({
          role: 'tool',
          content: msg.content,
          tool_call_id: msg.toolCallId,
        });
        break;
    }
  }

  return apiMessages;
}

/**
 * 格式化工具结果为可读文本
 */
function formatToolResult(result: ReturnType<typeof executeTool>): string {
  const lines: string[] = [];
  lines.push(`## ${result.display.title}`);
  for (const section of result.display.sections) {
    lines.push('');
    lines.push(`### ${section.heading}`);
    for (const line of section.lines) {
      lines.push(line);
    }
  }
  return lines.join('\n');
}
