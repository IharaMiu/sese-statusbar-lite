// ===== 纯净剧情上下文读取工具（自 map-system 下沉，消除 map ⇄ portrait 循环依赖） =====
import { getTavernHelper } from './env';
import { getAutoCardAPI } from './data-manager';
import { stripWithContextConfig } from './context-strip';

export function getRecentStoryContext(maxTurns: number): string {
  const api = getAutoCardAPI();
  try {
    if (api && typeof api.getStoryContext === 'function') {
      const ctx = api.getStoryContext(maxTurns);
      if (ctx) return String(ctx);
    }
  } catch (e) { /* ignore */ }
  try {
    if (typeof parent !== 'undefined' && (parent as any).SillyTavern && (parent as any).SillyTavern.chat) {
      const chat = (parent as any).SillyTavern.chat as any[];
      const ai: string[] = [];
      let turns = 0;
      for (let i = chat.length - 1; i >= 0 && turns < maxTurns; i--) {
        const m = chat[i];
        if (m && !m.is_user && m.mes) { ai.unshift(m.mes); turns++; }
      }
      return ai.join('\n\n');
    }
  } catch (e) { /* ignore */ }
  return '';
}

/** 资料块上下文：最近 N 层 AI 回复，过「上下文标签剥离」设置。三段式 AI 请求的资料块正文段专用。 */
export function getAiReplyContext(maxTurns: number): string {
  return stripWithContextConfig(getCleanChatHistory(maxTurns || 0));
}

/**
 * 获取纯净聊天历史（仅 AI 消息，含隐藏楼层，不含世界书深度条目、不含用户消息）。
 * 优先使用酒馆助手框架接口 getChatMessages（与 generateRaw 同源，iframe 内稳定可用，
 * 不依赖跨域访问 parent.SillyTavern.chat），避免 'chat_history' 占位符注入的世界书条目。
 * 回退：直接访问 SillyTavern.chat 原始数组。
 */
export function getCleanChatHistory(maxTurns: number): string {
  const th = getTavernHelper();
  if (th && typeof th.getChatMessages === 'function' && typeof th.getLastMessageId === 'function') {
    try {
      const lastId = th.getLastMessageId();
      if (typeof lastId === 'number' && lastId >= 0) {
        const startId = Math.max(0, lastId - maxTurns + 1);
        const range = `${startId}-${lastId}`;
        const messages = th.getChatMessages(range, {
          role: 'assistant',
          hide_state: 'all',
          include_swipes: false,
        }) as any[];
        if (Array.isArray(messages) && messages.length > 0) {
          const lines: string[] = [];
          let turns = 0;
          for (let i = messages.length - 1; i >= 0 && turns < maxTurns; i--) {
            const m = messages[i];
            if (!m || !m.message) continue;
            lines.unshift(`AI：${String(m.message).trim()}`);
            turns++;
          }
          if (lines.length > 0) return lines.join('\n\n');
        }
      }
    } catch (e) {
      console.warn('[地图] getChatMessages 调用失败，回退到 SillyTavern.chat:', e);
    }
  }
  try {
    const chatObj = (typeof parent !== 'undefined' && (parent as any).SillyTavern && (parent as any).SillyTavern.chat)
      ? (parent as any).SillyTavern.chat as any[]
      : ((window as any).SillyTavern && (window as any).SillyTavern.chat)
        ? (window as any).SillyTavern.chat as any[]
        : null;
    if (!chatObj || !Array.isArray(chatObj)) return '';
    const lines: string[] = [];
    let turns = 0;
    for (let i = chatObj.length - 1; i >= 0 && turns < maxTurns; i--) {
      const m = chatObj[i];
      if (!m || !m.mes) continue;
      if (m.is_user) continue;
      if (m.is_system || m.extra?.api === 'nomes') continue;
      lines.unshift(`AI：${String(m.mes).trim()}`);
      turns++;
    }
    return lines.join('\n\n');
  } catch (e) { /* ignore */ }
  return '';
}
