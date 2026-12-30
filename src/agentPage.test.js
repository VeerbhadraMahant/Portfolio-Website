import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as content from './data/content.js'
import { renderAgentPage } from './agentPage.js'

const strings = (v, key) =>
  key === 'id' || typeof v === 'number' ? [] : typeof v === 'string' ? [v] : Object.entries(v).flatMap(([k, x]) => strings(x, k))

test('the agent page contains every fact in content.js', () => {
  const html = renderAgentPage(content)
  const text = html.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
  for (const s of strings({ ...content })) assert.ok(text.includes(s), `missing: ${s}`)
  assert.doesNotMatch(html, /undefined|\[object/)
})

test('content is HTML-escaped', () => {
  const person = { ...content.person, summary: '<b>&"' }
  assert.ok(renderAgentPage({ ...content, person }).includes('&lt;b&gt;&amp;&quot;'))
})
