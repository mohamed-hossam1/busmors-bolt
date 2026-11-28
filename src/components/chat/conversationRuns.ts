import type { CanvasEvent } from './AgentCanvas'
import type { ChatMessage } from './employeeCards'

export interface ConversationRunState {
  key: string
  conversationId: string | null
  traceId: string
  liveStatus: string | null
  events: CanvasEvent[]
  userText: string
  pendingUserMessage: ChatMessage
}

export type ConversationRunMap = Readonly<Record<string, ConversationRunState>>
export type ConversationErrorMap = Readonly<Record<string, string>>

export function createDraftViewKey(id: string): string {
  return `draft:${id}`
}

export function startConversationRun(
  runs: ConversationRunMap,
  run: ConversationRunState,
): ConversationRunMap {
  return {
    ...runs,
    [run.key]: run,
  }
}

export function updateConversationRun(
  runs: ConversationRunMap,
  key: string,
  updater: (current: ConversationRunState) => ConversationRunState,
): ConversationRunMap {
  const existing = runs[key]
  if (!existing) return runs
  return {
    ...runs,
    [key]: updater(existing),
  }
}

export function rekeyConversationRun(
  runs: ConversationRunMap,
  fromKey: string,
  toKey: string,
  conversationId: string,
): ConversationRunMap {
  const existing = runs[fromKey]
  if (!existing) return runs
  if (fromKey === toKey) {
    return {
      ...runs,
      [toKey]: { ...existing, conversationId },
    }
  }
  const rest = { ...runs }
  delete rest[fromKey]
  rest[toKey] = {
    ...existing,
    key: toKey,
    conversationId,
  }
  return rest
}

export function finishConversationRun(
  runs: ConversationRunMap,
  key: string,
): ConversationRunMap {
  if (!(key in runs)) return runs
  const next = { ...runs }
  delete next[key]
  return next
}

export function setConversationError(
  errors: ConversationErrorMap,
  key: string,
  message: string | null,
): ConversationErrorMap {
  if (!message) {
    if (!(key in errors)) return errors
    const next = { ...errors }
    delete next[key]
    return next
  }
  return {
    ...errors,
    [key]: message,
  }
}

export function rekeyConversationError(
  errors: ConversationErrorMap,
  fromKey: string,
  toKey: string,
): ConversationErrorMap {
  if (fromKey === toKey || !(fromKey in errors)) return errors
  const next = { ...errors }
  const msg = next[fromKey]
  delete next[fromKey]
  next[toKey] = msg
  return next
}

/**
 * Ensure an in-flight user message stays visible if the conversation is
 * reloaded from the server before persistence finishes.
 */
export function mergeLoadedWithPendingRun(
  loaded: ReadonlyArray<ChatMessage>,
  activeRun: ConversationRunState | undefined,
): ChatMessage[] {
  if (!activeRun) return [...loaded]
  const pendingText = activeRun.pendingUserMessage.content.trim()
  const last = loaded[loaded.length - 1]
  if (last && last.role === 'user' && last.content.trim() === pendingText) {
    return [...loaded]
  }
  return [...loaded, activeRun.pendingUserMessage]
}

/**
 * Append the completed assistant reply to the currently visible messages of the
 * matching conversation, avoiding duplicate user messages if the thread was
 * reloaded while the stream was still running.
 */
export function applyCompletedTurnToMessages(
  current: ReadonlyArray<ChatMessage>,
  pendingUserMessage: ChatMessage,
  assistantMessage: ChatMessage,
  traceId?: string,
): ChatMessage[] {
  const withoutTrailingError =
    current.length > 0 && current[current.length - 1]?.error ? current.slice(0, -1) : [...current]

  const last = withoutTrailingError[withoutTrailingError.length - 1]
  const hasPendingAtTail = Boolean(
    last &&
      last.role === 'user' &&
      (last.id === pendingUserMessage.id || last.content.trim() === pendingUserMessage.content.trim()),
  )

  const base = hasPendingAtTail ? withoutTrailingError : [...withoutTrailingError, pendingUserMessage]
  const bound = base.map((m, idx) =>
    idx === base.length - 1 && m.role === 'user' && traceId
      ? { ...m, metadata: { ...m.metadata, traceId } }
      : m,
  )

  return [...bound, assistantMessage]
}
