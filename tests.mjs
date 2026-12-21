import test from 'node:test';import assert from 'node:assert/strict';import {parse,normalize,matches,toCSV,exportRows} from './core.mjs';
test('Okta shape normalized',()=>assert.deepEqual(normalize({published:'2026-01-01T00:00:00Z',actor:{alternateId:'a'},eventType:'login',outcome:{result:'SUCCESS'},client:{ipAddress:'192.0.2.1'}}),{time:'2026-01-01T00:00:00.000Z',actor:'a',event:'login',outcome:'SUCCESS',ip:'192.0.2.1'}));
test('JSONL malformed fails',()=>assert.throws(()=>parse('{}\nno','jsonl')));
test('quoted CSV',()=>assert.equal(parse('actor,event\r\n"a","a,b"','csv')[0].event,'a,b'));
test('CSV formula guarded',()=>assert.match(toCSV([{event:'  =1+1'}],false),/"'  =1\+1"/));
test('identity omitted by default',()=>assert.deepEqual(exportRows([{time:'',event:'x',outcome:'',actor:'a',ip:'b'}],false),[{time:'',event:'x',outcome:''}]));
test('filter respects field',()=>assert.equal(matches({actor:'a',event:'login',outcome:'SUCCESS',time:'',ip:''},'LOG','a','SUCCESS'),true));
test('round trip',()=>assert.equal(parse(JSON.stringify({schemaVersion:1,projectType:'loglab',payload:{events:[{time:'',event:'x',outcome:'SUCCESS'}]}}),'json')[0].event,'x'));
test('invalid quote',()=>assert.throws(()=>parse('event\n"broken','csv')));

test('ambiguous unzoned timestamp omitted',()=>assert.equal(normalize({time:'2026-01-01T10:00:00'}).time,''));
test('trimmed duplicate headers rejected',()=>assert.throws(()=>parse('actor, actor\n1,2','csv')));
