import { useState, useRef, useEffect, useCallback } from 'react';
import { askAIApi } from '../../services/askai.api';
import type { ChatBubbleMessage, ChatMessage } from '../../types/askai';
import './AskAIBubble.css';

const STORAGE_KEY = 'askai_history';

function loadHistory(): ChatBubbleMessage[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatBubbleMessage[];
    return parsed.map((m) => ({ ...m, timestamp: new Date(m.timestamp) }));
  } catch {
    return [];
  }
}

function saveHistory(messages: ChatBubbleMessage[]) {
  try {
    // Keep last 50 messages only
    const toSave = messages.slice(-50);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // ignore storage errors
  }
}

export default function AskAIBubble() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatBubbleMessage[]>(loadHistory);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !modelsLoaded) {
      askAIApi
        .getModels()
        .then((res) => {
          setAvailableModels(res.models);
          if (res.models.length > 0 && !selectedModel) {
            setSelectedModel(res.models[0]);
          }
          setModelsLoaded(true);
        })
        .catch(() => {
          setModelsLoaded(true);
        });
    }
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, modelsLoaded, selectedModel]);

  useEffect(() => {
    saveHistory(messages.filter((m) => !m.isLoading));
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: ChatBubbleMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    const loadingMsg: ChatBubbleMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isLoading: true,
    };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const history = messages
        .filter((m) => !m.isLoading)
        .map<ChatMessage>((m) => ({ role: m.role, content: m.content }));

      const response = await askAIApi.chat({
        model: selectedModel || undefined,
        messages: [...history, { role: 'user', content: text }],
      });

      const assistantMsg: ChatBubbleMessage = {
        id: loadingMsg.id,
        role: 'assistant',
        content: response.message.content,
        timestamp: new Date(),
        isLoading: false,
      };

      setMessages((prev) =>
        prev.map((m) => (m.id === loadingMsg.id ? assistantMsg : m))
      );
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : 'Gagal menghubungi Ollama. Pastikan Ollama berjalan di lokal.';
      setError(errMsg);
      setMessages((prev) => prev.filter((m) => m.id !== loadingMsg.id));
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, selectedModel]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearHistory = () => {
    setMessages([]);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      {/* Floating bubble button */}
      <button
        className={`askai-bubble-btn ${isOpen ? 'askai-bubble-btn--open' : ''}`}
        onClick={() => setIsOpen((v) => !v)}
        title="Ask AI"
        aria-label="Toggle AI Chat"
      >
        {isOpen ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.832-1.438A9.96 9.96 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" />
            <path d="M8 10h.01M12 10h.01M16 10h.01" strokeLinecap="round" />
          </svg>
        )}
        <span className="askai-bubble-label">Ask AI</span>
      </button>

      {/* Chat panel */}
      {isOpen && (
        <div className="askai-panel" role="dialog" aria-label="AI Chat">
          {/* Header */}
          <div className="askai-panel__header">
            <div className="askai-panel__header-left">
              <span className="askai-panel__icon">🤖</span>
              <div>
                <h4>Ask AI</h4>
                <span className="askai-panel__subtitle">Powered by Ollama</span>
              </div>
            </div>
            <div className="askai-panel__header-actions">
              {messages.length > 0 && (
                <button
                  className="askai-icon-btn"
                  onClick={clearHistory}
                  title="Hapus riwayat"
                  aria-label="Clear chat history"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                  </svg>
                </button>
              )}
              <button
                className="askai-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Tutup"
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Model selector */}
          {availableModels.length > 0 && (
            <div className="askai-model-bar">
              <label htmlFor="askai-model-select">Model:</label>
              <select
                id="askai-model-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {availableModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Messages */}
          <div className="askai-messages">
            {messages.length === 0 && (
              <div className="askai-empty">
                <span>👋</span>
                <p>Halo! Ada yang bisa saya bantu?</p>
                <small>Tekan Enter untuk kirim, Shift+Enter untuk baris baru.</small>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`askai-msg askai-msg--${msg.role}`}
              >
                <div className="askai-msg__bubble">
                  {msg.isLoading ? (
                    <span className="askai-typing">
                      <span /><span /><span />
                    </span>
                  ) : (
                    <span className="askai-msg__text">{msg.content}</span>
                  )}
                </div>
                {!msg.isLoading && (
                  <span className="askai-msg__time">{formatTime(msg.timestamp)}</span>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Error */}
          {error && (
            <div className="askai-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          {/* Input area */}
          <div className="askai-input-area">
            <textarea
              ref={inputRef}
              className="askai-input"
              placeholder="Ketik pesan... (Enter kirim)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={isLoading}
            />
            <button
              className="askai-send-btn"
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              title="Kirim"
              aria-label="Send message"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
