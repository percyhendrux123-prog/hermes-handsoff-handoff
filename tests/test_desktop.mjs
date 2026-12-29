// The Desktop half against a fake app: node --test tests/
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const source = readFileSync(new URL('../desktop/plugin.js', import.meta.url), 'utf8')
  .replace("import { host } from '@hermes/plugin-sdk'", 'const host = globalThis.fakeHost')

async function setup({ shown = 's1', claimOk = true, opens = true } = {}) {
  const calls = { rest: [], actions: [], sent: [], notes: [] }
  const atom = v => ({ get: () => v, subscribe: () => () => {} })
  globalThis.fakeHost = {
    state: { focusedStoredSessionId: atom(shown), focusedSessionId: atom(null), activeSessionId: atom(null) },
    composer: { submit: (to, text) => { calls.sent.push([to, text]); return true } },
    notify: n => calls.notes.push(n)
  }
  const url = 'data:text/javascript,' + encodeURIComponent(source + `\n// ${Math.random()}`)
  const plugin = (await import(url)).default
  let onEvent
  plugin.register({
    onEvent: (_name, fn) => { onEvent = fn },
    runAction: name => { calls.actions.push(name); return { ok: opens } },
    rest: async path => {
      calls.rest.push(path)
      if (path !== '/claim') return { ok: true }
      return claimOk ? { ok: true, prompt: 'seed', step: 1, max_chain: 2, handoff_path: '/h.md' } : { ok: false }
    }
  })
  const fire = async payload => { onEvent({ payload }); await new Promise(r => setTimeout(r, 400)) }
  return { calls, fire }
}

test('the window showing the chat opens one new chat and sends the prompt once', async () => {
  const { calls, fire } = await setup()
  await fire({ id: 'p1', session_id: 's1' })
  assert.deepEqual(calls.actions, ['session.new'])
  assert.deepEqual(calls.sent, [['new', 'seed']])
})

test('a window showing another chat does nothing', async () => {
  const { calls, fire } = await setup({ shown: 'other' })
  await fire({ id: 'p1', session_id: 's1' })
  assert.deepEqual([calls.rest, calls.actions, calls.sent], [[], [], []])
})

test('a lost claim opens nothing', async () => {
  const { calls, fire } = await setup({ claimOk: false })
  await fire({ id: 'p1', session_id: 's1' })
  assert.deepEqual([calls.actions, calls.sent], [[], []])
})

test('a new chat that does not open sends nothing and warns', async () => {
  const { calls, fire } = await setup({ opens: false })
  await fire({ id: 'p1', session_id: 's1' })
  assert.deepEqual(calls.sent, [])
  assert.equal(calls.notes[0].kind, 'warning')
})
