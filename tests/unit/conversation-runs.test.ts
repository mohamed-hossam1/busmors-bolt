import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  applyCompletedTurnToMessages,
  createDraftViewKey,
  finishConversationRun,
  mergeLoadedWithPendingRun,
  rekeyConversationError,
  rekeyConversationRun,
  setConversationError,
  startConversationRun,
  updateConversationRun,
  type ConversationErrorMap,
  type ConversationRunMap,
} from '../../src/components/chat/conversationRuns'
import type { ChatMessage } from '../../src/components/chat/employeeCards'

describe('conversationRuns state isolation', () => {
  const userMsg = (id: string, content: string): ChatMessage => ({
    id,
    role: 'user',
    content,
  })

  it('scopes active runs and live status to their own conversation key', () => {
    let runs: ConversationRunMap = {}
    runs = startConversationRun(runs, {
      key: 'conv-a',
      conversationId: 'conv-a',
      traceId: 'live',
      liveStatus: null,
      events: [],
      userText: 'Build a pitch deck',
      pendingUserMessage: userMsg('u-1', 'Build a pitch deck'),
    })

    runs = updateConversationRun(runs, 'conv-a', (run) => ({
      ...run,
      liveStatus: 'Drafting response and outputs...',
      traceId: 'trace-a',
    }))

    assert.equal(runs['conv-a']?.liveStatus, 'Drafting response and outputs...')
    assert.equal(runs['conv-b'], undefined)

    // Updating a non-existent run is a safe no-op
    const unchanged = updateConversationRun(runs, 'conv-b', (run) => ({
      ...run,
      liveStatus: 'Should not exist',
    }))
    assert.deepEqual(unchanged, runs)
  })

  it('rekeys draft runs and errors when init resolves the server conversationId', () => {
    const draftKey = createDraftViewKey('abc')
    let runs: ConversationRunMap = startConversationRun({}, {
      key: draftKey,
      conversationId: null,
      traceId: 'live',
      liveStatus: 'Understanding your request...',
      events: [],
      userText: 'Hello',
      pendingUserMessage: userMsg('u-1', 'Hello'),
    })

    runs = rekeyConversationRun(runs, draftKey, 'conv-new', 'conv-new')
    assert.equal(runs[draftKey], undefined)
    assert.equal(runs['conv-new']?.conversationId, 'conv-new')
    assert.equal(runs['conv-new']?.key, 'conv-new')

    let errors: ConversationErrorMap = setConversationError({}, draftKey, 'Network error')
    errors = rekeyConversationError(errors, draftKey, 'conv-new')
    assert.equal(errors[draftKey], undefined)
    assert.equal(errors['conv-new'], 'Network error')

    runs = finishConversationRun(runs, 'conv-new')
    assert.equal(runs['conv-new'], undefined)
  })

  it('merges pending in-flight user message only when not yet persisted', () => {
    const pending = userMsg('u-local', 'Write 3 posts')
    const run = {
      key: 'conv-a',
      conversationId: 'conv-a',
      traceId: 'trace-a',
      liveStatus: 'Drafting...',
      events: [],
      userText: 'Write 3 posts',
      pendingUserMessage: pending,
    }

    const withoutPersistedUser = mergeLoadedWithPendingRun(
      [{ id: 'm-1', role: 'assistant', content: 'Earlier reply' }],
      run,
    )
    assert.equal(withoutPersistedUser.length, 2)
    assert.equal(withoutPersistedUser[1]?.content, 'Write 3 posts')

    const withPersistedUser = mergeLoadedWithPendingRun(
      [
        { id: 'm-1', role: 'assistant', content: 'Earlier reply' },
        { id: 'm-2', role: 'user', content: 'Write 3 posts' },
      ],
      run,
    )
    assert.equal(withPersistedUser.length, 2)
  })

  it('applies completed assistant reply without duplicating repeated user prompts', () => {
    const earlierUser = userMsg('u-old', 'hi')
    const earlierAssistant: ChatMessage = { id: 'a-old', role: 'assistant', content: 'hello' }
    const newUser = userMsg('u-new', 'hi')
    const newAssistant: ChatMessage = {
      id: 'a-new',
      role: 'assistant',
      content: 'hello again',
      metadata: { traceId: 'trace-2' },
    }

    // Case 1: thread reloaded without the latest user message yet
    const res1 = applyCompletedTurnToMessages(
      [earlierUser, earlierAssistant],
      newUser,
      newAssistant,
      'trace-2',
    )
    assert.equal(res1.length, 4)
    assert.equal(res1[2]?.metadata?.traceId, 'trace-2')
    assert.equal(res1[3]?.content, 'hello again')

    // Case 2: latest user message is already at the tail
    const res2 = applyCompletedTurnToMessages(
      [earlierUser, earlierAssistant, { id: 'db-u-new', role: 'user', content: 'hi' }],
      newUser,
      newAssistant,
      'trace-2',
    )
    assert.equal(res2.length, 4)
    assert.equal(res2[2]?.metadata?.traceId, 'trace-2')
    assert.equal(res2[3]?.content, 'hello again')
  })
})
