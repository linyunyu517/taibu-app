// ===== 消息类型 =====
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'tool';
  content: string;
  reasoningContent?: string;         // DeepSeek thinking_mode reasoning
  toolCalls?: ToolCall[];
  toolCallId?: string;
  toolName?: string;
  timestamp: number;
  isStreaming?: boolean;             // 正在流式接收
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;               // JSON string
  };
}

// ===== API 类型 =====
export interface DeepSeekConfig {
  apiKey: string;
  baseUrl: string;
  model: 'deepseek-v4-flash' | 'deepseek-v4-pro';
  thinkingMode: boolean;
  reasoningEffort: 'low' | 'medium' | 'high' | 'max';
  temperature: number;
  maxTokens: number;
}

export interface DeepSeekMessage {
  role: 'user' | 'assistant' | 'tool' | 'system';
  content: string;
  tool_call_id?: string;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }>;
  reasoning_content?: string;        // thinking_mode extra field
}

export interface StreamChunk {
  type: 'chunk' | 'tool_call' | 'reasoning' | 'done' | 'error';
  content?: string;
  toolCalls?: ToolCall[];
  reasoningContent?: string;
  error?: string;
}

// ===== 命理工具类型 =====
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, {
      type: string;
      description: string;
      enum?: string[];
      items?: { type: string; enum?: string[] };
      minimum?: number;
      maximum?: number;
      default?: any;
    }>;
    required: string[];
  };
}

export interface ToolResult {
  toolName: string;
  raw: any;
  display: {
    title: string;
    sections: ToolResultSection[];
  };
}

export interface ToolResultSection {
  heading: string;
  lines: string[];
  type?: 'text' | 'gua' | 'stars' | 'bagua' | 'warning' | 'luck';
}

// ===== 设置 =====
export interface Settings {
  deepseek: DeepSeekConfig;
  fontSize: 'small' | 'medium' | 'large';
  historyEnabled: boolean;
}

// ===== 聊天 =====
export interface ChatState {
  messages: ChatMessage[];
  isProcessing: boolean;
  sessionStartTime: number;
}
