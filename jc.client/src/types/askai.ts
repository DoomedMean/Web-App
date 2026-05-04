export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AskAIGenerateRequest {
  prompt: string;
  model?: string;
}

export interface AskAIGenerateResponse {
  model: string;
  response: string;
  done: boolean;
  totalDuration?: number;
  doneReason?: string;
}

export interface AskAIChatRequest {
  model?: string;
  messages: ChatMessage[];
}

export interface AskAIChatResponse {
  model: string;
  message: ChatMessage;
  done: boolean;
  totalDuration?: number;
  doneReason?: string;
}

export interface AskAIModelsResponse {
  models: string[];
}

export interface ChatBubbleMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isLoading?: boolean;
}
