import { api } from '../services/api';
import type {
  AskAIGenerateRequest,
  AskAIGenerateResponse,
  AskAIChatRequest,
  AskAIChatResponse,
  AskAIModelsResponse,
} from '../types/askai';

export const askAIApi = {
  generate: async (request: AskAIGenerateRequest): Promise<AskAIGenerateResponse> => {
    const { data } = await api.post<AskAIGenerateResponse>('/api/askai/generate', request);
    return data;
  },

  chat: async (request: AskAIChatRequest): Promise<AskAIChatResponse> => {
    const { data } = await api.post<AskAIChatResponse>('/api/askai/chat', request);
    return data;
  },

  getModels: async (): Promise<AskAIModelsResponse> => {
    const { data } = await api.get<AskAIModelsResponse>('/api/askai/models');
    return data;
  },
};
