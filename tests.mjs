import test from 'node:test';import assert from 'node:assert/strict';import {parse,normalize,matches,toCSV,exportRows,chronological,sourceStats,dailyBins,failed} from './core.mjs';
test('Okta shape normalized',()=>assert.deepEqual(exportRows([normalize({published:'2026-01-01T00:00:00Z',actor:{alternateId:'a'},eventType:'login',outcome:{result:'SUCCESS'},client:{ipAddress:'192.0.2.1'}})],true)[0],{time:'2026-01-01T00:00:00.000Z',actor:'a',event:'login',outcome:'SUCCESS',ip:'192.0.2.1',source:'Okta'}));
test('JSONL malformed fails',()=>assert.throws(()=>parse('{}\nno','jsonl')));
test('quoted CSV',()=>assert.equal(parse('actor,event\r\n"a","a,b"','csv')[0].event,'a,b'));
test('CSV formula guarded',()=>assert.match(toCSV([{event:'  =1+1'}],false),/"'  =1\+1"/));
test('identity omitted by default',()=>assert.deepEqual(exportRows([{time:'',event:'x',outcome:'',actor:'a',ip:'b'}],false),[{time:'',event:'x',outcome:'',source:'Unknown'}]));
test('filter respects field',()=>assert.equal(matches({actor:'a',event:'login',outcome:'SUCCESS',time:'',ip:''},'LOG','a','SUCCESS'),true));
test('round trip',()=>assert.equal(parse(JSON.stringify({schemaVersion:1,projectType:'loglab',payload:{events:[{time:'',event:'x',outcome:'SUCCESS'}]}}),'json')[0].event,'x'));
test('invalid quote',()=>assert.throws(()=>parse('event\n"broken','csv')));

test('ambiguous unzoned timestamp omitted',()=>assert.equal(normalize({time:'2026-01-01T10:00:00'}).time,''));
test('trimmed duplicate headers rejected',()=>assert.throws(()=>parse('actor, actor\n1,2','csv')));

test('native Okta flattened CSV: preserves observed endpoint and separate IP chain',()=>{const r=parse('timestamp,event_type,actor.alternate_id,actor.type,outcome.result,client.ip_address,request.ip_chain.ip,target0.display_name,client.device,client.user_agent.os\n2026-01-01T10:00:00Z,user.session.start,demo@example.invalid,User,SUCCESS,192.0.2.1,"198.51.100.1, 192.0.2.1",Demo App,Computer,Linux','csv')[0];assert.equal(r.source,'Okta');assert.equal(r.actor,'demo@example.invalid');assert.equal(r.event,'user.session.start');assert.equal(r.outcome,'SUCCESS');assert.equal(r.ip,'192.0.2.1');assert.equal(r.ipChain,'198.51.100.1, 192.0.2.1');assert.equal(r.target,'Demo App');assert.equal(r.device,'Computer');assert.equal(r.os,'Linux');assert.ok(matches(r,'demo app','',''));assert.ok(!('ipChain' in exportRows([r],false)[0]));});
test('retain Okta service actors, not only humans',()=>{const r=normalize({timestamp:'2026-01-01T10:00:00Z',event_type:'system.operation','actor.alternate_id':'service','actor.type':'SystemPrincipal'});assert.equal(r.actorType,'SystemPrincipal');assert.equal(r.actor,'service');});
test('native nested Okta fields',()=>{const r=normalize({published:'2026-01-01T00:00:00Z',eventType:'user.authentication.sso',actor:{alternateId:'demo@example.invalid',id:'synthetic',type:'User'},target:[{displayName:'Demo App'}],client:{ipAddress:'192.0.2.1',userAgent:{os:'Linux'}},request:{ipChain:[{ip:'198.51.100.9'}]}});assert.equal(r.target,'Demo App');assert.equal(r.ipChain,'198.51.100.9');assert.equal(r.actorId,'synthetic');});
test('sort timestamps ascending and missing last',()=>assert.deepEqual(chronological([{time:''},{time:'2026-01-02T00:00:00Z'},{time:'2026-01-01T00:00:00Z'}]).map(r=>r.time),['2026-01-01T00:00:00Z','2026-01-02T00:00:00Z','']));

import {sampleEvents} from './sample.mjs';
test('explicit source aliases and unlabeled events',()=>{
 assert.equal(normalize({source:'gws'}).source,'Google Workspace');
 assert.equal(normalize({provider:'google cloud platform'}).source,'GCP');
 assert.equal(normalize({event:'repo.clone'}).source,'Unknown');
 assert.equal(normalize({source:'unmapped-system'}).source,'Other');
 assert.equal(normalize({source:'GitHub',target:'synthetic repo'}).target,'synthetic repo');
});
test('source provenance survives CSV and JSON re-import with identities redacted',()=>{
 const rows=[normalize({source:'GitHub',actor:'a',ip:'192.0.2.1',event:'repo.read'})];
 const exported=exportRows(rows,false);assert.equal(exported[0].source,'GitHub');assert.ok(!('actor' in exported[0]));
 assert.equal(parse(toCSV(rows,false),'csv')[0].source,'GitHub');
 assert.equal(parse(JSON.stringify(exported),'json')[0].source,'GitHub');
});
test('30-day sample deterministic, four-source, plausible rhythm, safe identities',()=>{
 const r=sampleEvents();assert.deepEqual(r,sampleEvents());assert.equal(r.length,3835);
 assert.equal(r[0].time.slice(0,10),'2026-04-01');assert.equal(r.at(-1).time.slice(0,10),'2026-04-30');
 const stats=sourceStats(r);assert.equal(stats.length,4);assert.equal(stats.reduce((s,v)=>s+v.count,0),r.length);
 assert.ok(Math.abs(stats.reduce((s,v)=>s+v.percent,0)-100)<1e-8);
 assert.ok(r.every(v=>v.actor.endsWith('@northstar.example.invalid')&&/^(192\.0\.2\.|203\.0\.113\.)/.test(v.ip)));
 const bins=dailyBins(r);assert.equal(bins.length,30);
 assert.ok(bins[3].count<bins[2].count); // Saturday vs Friday
});
test('suspicious activity can be filtered across sources, then isolated by date',()=>{
 const r=sampleEvents(),suspicious=r.filter(v=>matches(v,'203.0.113.77','',''));
 assert.equal(suspicious.length,57);assert.equal(sourceStats(suspicious).length,4);
 assert.equal(suspicious.filter(failed).length,8);
 assert.ok(suspicious.every(v=>v.time<'2026-04-24'));
 const bins=dailyBins(suspicious,r);assert.equal(bins.length,30);assert.equal(bins.filter(b=>b.count).length,2);
 assert.equal(bins.reduce((s,b)=>s+b.count,0),57);
 assert.ok(bins[21].count>bins[22].count);
});
test('empty source stats and timeline are safe, large date ranges bounded',()=>{
 assert.deepEqual(sourceStats([]),[]);assert.deepEqual(dailyBins([]),[]);
 assert.ok(dailyBins([{time:'2000-01-01T00:00:00Z'},{time:'2026-01-01T00:00:00Z'}]).length<=60);
});
