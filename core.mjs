export const MAX_BYTES=20*1024*1024,MAX_ROWS=100000;
const str=v=>typeof v==='string'||typeof v==='number'||typeof v==='boolean'?String(v).slice(0,1024):'';
export function normalize(r){
 if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Each event must be an object');
 const raw=str(r.published??r.timestamp??r.time??r.date),time=/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)?Date.parse(raw):NaN;
 return {time:Number.isFinite(time)?new Date(time).toISOString():'',actor:str(r.actor?.alternateId??r.actor?.displayName??r.actor??r.user??r.identity),event:str(r.eventType??r.event??r.action??r.message),outcome:str(r.outcome?.result??r.outcome??r.result??r.status).toUpperCase(),ip:str(r.client?.ipAddress??r.ip??r.ipAddress)};
}
export function csvRows(s){
 let rows=[],row=[],field='',q=false,after=false;
 function cell(){if(row.length>=256)throw Error('Too many CSV fields');row.push(field);field='';after=false;}
 function line(){cell();if(row.some(x=>x!=='')){rows.push(row);if(rows.length>MAX_ROWS+1)throw Error('Too many rows');}row=[];}
 for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c==='"'){if(s[i+1]==='"'){field+='"';i++;}else{q=false;after=true;}}else field+=c;}
 else if(c===',' )cell();else if(c==='\n'||c==='\r'){if(c==='\r'&&s[i+1]==='\n')i++;line();}else if(c==='"'&&!field&&!after)q=true;else if(c==='"'||after)throw Error('Invalid CSV quoting');else field+=c;}
 if(q)throw Error('Unclosed CSV quote');if(row.length||field||after)line();const header=(rows.shift()??[]).map(h=>h.trim());if(!header.length||header.some(h=>!h)||new Set(header).size!==header.length)throw Error('Missing or duplicate CSV headers');
 return rows.map((r,i)=>{if(r.length!==header.length)throw Error('CSV column count mismatch at row '+(i+2));return Object.fromEntries(header.map((h,j)=>[h.trim(),r[j]]));});
}
export function parse(text,format){
 const s=text.replace(/^\uFEFF/,'').trim();if(!s)throw Error('Empty file');let rows;
 if(format==='csv')rows=csvRows(s);else if(format==='jsonl'||format==='ndjson'){rows=s.split(/\r?\n/).filter(x=>x.trim());if(rows.length>MAX_ROWS)throw Error('Too many rows');rows=rows.map((x,i)=>{try{return JSON.parse(x)}catch{throw Error('Invalid JSONL event '+(i+1))}});}
 else {const v=JSON.parse(s);rows=Array.isArray(v)?v:v.events??v.payload?.events;if(!Array.isArray(rows))throw Error('Expected JSON array, events array or LogLab export');}
 if(rows.length>MAX_ROWS)throw Error('Too many rows');return rows.map(normalize);
}
export function matches(r,q,actor,outcome){return (!actor||r.actor===actor)&&(!outcome||r.outcome===outcome)&&(!q||Object.values(r).some(v=>v.toLowerCase().includes(q.toLowerCase())))}
export const failed=r=>/^(FAILURE|FAIL|FAILED|DENIED|ERROR)$/.test(r.outcome);
export function exportRows(rows,include){return rows.map(({time,actor,event,outcome,ip})=>include?{time,actor,event,outcome,ip}:{time,event,outcome})}
export function toCSV(rows,include){const cols=include?['time','actor','event','outcome','ip']:['time','event','outcome'];const esc=v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};return [cols.join(','),...rows.map(r=>cols.map(c=>esc(r[c])).join(','))].join('\r\n');}
