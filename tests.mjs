import test from 'node:test';import assert from 'node:assert/strict';import {parse,normalize,matches,toCSV,exportRows,chronological} from './core.mjs';
test('Okta shape normalized',()=>assert.deepEqual(exportRows([normalize({published:'2026-01-01T00:00:00Z',actor:{alternateId:'a'},eventType:'login',outcome:{result:'SUCCESS'},client:{ipAddress:'192.0.2.1'}})],true)[0],{time:'2026-01-01T00:00:00.000Z',actor:'a',event:'login',outcome:'SUCCESS',ip:'192.0.2.1'}));
test('JSONL malformed fails',()=>assert.throws(()=>parse('{}\nno','jsonl')));
test('quoted CSV',()=>assert.equal(parse('actor,event\r\n"a","a,b"','csv')[0].event,'a,b'));
test('CSV formula guarded',()=>assert.match(toCSV([{event:'  =1+1'}],false),/"'  =1\+1"/));
test('identity omitted by default',()=>assert.deepEqual(exportRows([{time:'',event:'x',outcome:'',actor:'a',ip:'b'}],false),[{time:'',event:'x',outcome:''}]));
test('filter respects field',()=>assert.equal(matches({actor:'a',event:'login',outcome:'SUCCESS',time:'',ip:''},'LOG','a','SUCCESS'),true));
test('round trip',()=>assert.equal(parse(JSON.stringify({schemaVersion:1,projectType:'loglab',payload:{events:[{time:'',event:'x',outcome:'SUCCESS'}]}}),'json')[0].event,'x'));
test('invalid quote',()=>assert.throws(()=>parse('event\n"broken','csv')));

test('ambiguous unzoned timestamp omitted',()=>assert.equal(normalize({time:'2026-01-01T10:00:00'}).time,''));
test('trimmed duplicate headers rejected',()=>assert.throws(()=>parse('actor, actor\n1,2','csv')));

test('native Okta flattened CSV: preserves observed endpoint and separate IP chain',()=>{const r=parse('timestamp,event_type,actor.alternate_id,actor.type,outcome.result,client.ip_address,request.ip_chain.ip,target0.display_name,client.device,client.user_agent.os\n2026-01-01T10:00:00Z,user.session.start,demo@example.invalid,User,SUCCESS,192.0.2.1,"198.51.100.1, 192.0.2.1",Demo App,Computer,Linux','csv')[0];assert.equal(r.source,'Okta');assert.equal(r.actor,'demo@example.invalid');assert.equal(r.event,'user.session.start');assert.equal(r.outcome,'SUCCESS');assert.equal(r.ip,'192.0.2.1');assert.equal(r.ipChain,'198.51.100.1, 192.0.2.1');assert.equal(r.target,'Demo App');assert.equal(r.device,'Computer');assert.equal(r.os,'Linux');assert.ok(matches(r,'demo app','',''));assert.ok(!('ipChain' in exportRows([r],false)[0]));});
test('retain Okta service actors, not only humans',()=>{const r=normalize({timestamp:'2026-01-01T10:00:00Z',event_type:'system.operation','actor.alternate_id':'service','actor.type':'SystemPrincipal'});assert.equal(r.actorType,'SystemPrincipal');assert.equal(r.actor,'service');});
test('native nested Okta fields',()=>{const r=normalize({published:'2026-01-01T00:00:00Z',eventType:'user.authentication.sso',actor:{alternateId:'demo@example.invalid',id:'synthetic',type:'User'},target:[{displayName:'Demo App'}],client:{ipAddress:'192.0.2.1',userAgent:{os:'Linux'}},request:{ipChain:[{ip:'198.51.100.9'}]}});assert.equal(r.target,'Demo App');assert.equal(r.ipChain,'198.51.100.9');assert.equal(r.actorId,'synthetic');});
test('sort timestamps ascending and missing last',()=>assert.deepEqual(chronological([{time:''},{time:'2026-01-02T00:00:00Z'},{time:'2026-01-01T00:00:00Z'}]).map(r=>r.time),['2026-01-01T00:00:00Z','2026-01-02T00:00:00Z','']));
