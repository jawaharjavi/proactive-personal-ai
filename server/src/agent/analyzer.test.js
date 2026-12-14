import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeEmail,draftReply} from './analyzer.js';

process.env.OPENAI_API_KEY='';

test('detects an actionable request and deadline from an email',async()=>{
  const result=await analyzeEmail({subject:'Proposal review',snippet:'Please review and send feedback by Friday.',body:'Please review the proposal and send your feedback by Friday.',from:'Alex <alex@example.com>',date:'Mon'});
  assert.equal(result.actionable,true);
  assert.equal(result.priority,'high');
  assert.equal(result.dueHint.toLowerCase(),'by friday');
});

test('does not create an action for a routine informational email',async()=>{
  const result=await analyzeEmail({subject:'Weekly newsletter',snippet:'Here are this week updates.',body:'For your information, the monthly newsletter is attached.',from:'News <news@example.com>',date:'Mon'});
  assert.equal(result.actionable,false);
});

test('fallback reply draft is addressed and remains plain text',async()=>{
  const draft=await draftReply({from:'Alex Example <alex@example.com>',subject:'Project update',body:'Please share an update.',snippet:'Please share an update.'});
  assert.equal(draft.to,'alex@example.com');
  assert.equal(draft.subject,'Re: Project update');
  assert.match(draft.body,/\n\n/);
});
