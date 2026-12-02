import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../public/check-in-client.js',import.meta.url),'utf8');
test('staff preparation downloads walk-in form data and full roster while search counts registrations separately from guests',async()=>{
 const nodes=new Map(),node=()=>({value:'',textContent:'',append(){},replaceChildren(){}}),get=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
 const saved=new Map(),preparations=[],calls=[];let prepareAction;
 const data={event:{name:'Party'},total:401,checked:1,remaining:400,matched:246,rows:[]};
 const offline={prepared:async(kind,slug)=>saved.get(kind),jobs:async()=>[],localRows:async()=>[],sync(){},panel:async(host,kind,slug,action)=>{prepareAction=action;},prepare:async(kind,slug,value)=>{preparations.push(kind);saved.set(kind,value);},set:async()=>{}};
 const context={document:{getElementById:get,createElement:node,hidden:false},window:{WclOffline:offline,addEventListener(){}},location:{search:'?event=hp',hash:'#private-token',pathname:'/check-in.html'},sessionStorage:{setItem(){},getItem(){}},history:{replaceState(){}},navigator:{onLine:true},URLSearchParams,AbortSignal,structuredClone,setInterval(){},setTimeout,clearTimeout,fetch:async(url)=>{calls.push(url);return Response.json(url.includes('/events?')?{event:{name:'Party',questionnaire:'internal'}}:data);}};
 vm.runInNewContext(source,context);await new Promise(r=>setTimeout(r,20));
 assert.equal(get('walkIn').href,'/event/hp#registration');assert.match(get('matchCount').textContent,/50 of 246 matching registrations/);assert.match(get('matchCount').textContent,/plus-one/);
 await prepareAction();assert.deepEqual(preparations,['registration','checkin']);assert.ok(calls.some(u=>u.includes('offline=1')));assert.equal(saved.get('registration').event.name,'Party');assert.match(get('walkInHelp').textContent,/prepared on this device/);
});
