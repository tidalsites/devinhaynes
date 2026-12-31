import test from 'node:test';
import assert from 'node:assert/strict';
import { chatInput, localRequest, savedHistory, suggestions } from '../lib/chat/contract.ts';

const user = {role: 'user', content: 'What is Tidal Sites?'};
const reply = {role: 'assistant', content: 'A web development business.'};

test('accepts bounded conversations ending with a visitor question', () => {
  assert.ok(chatInput.safeParse({messages: [user, reply, user]}).success);
  for (const messages of [[], [reply], [user, user], [user, reply], [{...user, role:'system'}], [{...user, content:' '}], [{...user, content:'a'.repeat(513)}], [...Array(10).fill([user,reply]).flat(),user]]) {
    assert.equal(chatInput.safeParse({messages}).success, false);
  }
  assert.equal(chatInput.safeParse({messages:[user], provider:'codex'}).success, false);
});

test('requires same-origin loopback development requests', () => {
  const headers = new Headers({host:'localhost:3000', origin:'http://localhost:3000','content-type':'application/json'});
  assert.ok(localRequest(headers, 'development'));
  assert.ok(!localRequest(headers, 'production'));
  headers.set('origin','https://example.org');
  assert.ok(!localRequest(headers, 'development'));
  headers.set('host','example.org');
  assert.ok(!localRequest(headers, 'development'));
  headers.delete('origin');
  assert.ok(!localRequest(headers, 'development'));
});

test('history accepts complete exchanges only and does not repeat suggestions', () => {
  assert.ok(savedHistory.safeParse([user, reply]).success);
  assert.ok(!savedHistory.safeParse([user]).success);
  assert.ok(!savedHistory.safeParse([reply, user]).success);
  const prompts = suggestions([user, reply]);
  assert.match(prompts.join(' '), /Tidal Sites/);
  assert.ok(!suggestions([user, reply, {role:'user',content:prompts[0]}, reply]).includes(prompts[0]));
});
