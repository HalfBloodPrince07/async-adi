{
/* the MCP playground: message shapes captured from notes_server.py on mcp 2.3.0 */
const now=()=>new Date().toISOString().slice(0,19).replace('T',' '); // SQLite CURRENT_TIMESTAMP is UTC
const TOOLS=[{"description": "Save a note. Use this when the user asks you to remember something.", "inputSchema": {"type": "object", "properties": {"title": {"title": "Title", "type": "string"}, "body": {"title": "Body", "type": "string"}}, "required": ["title", "body"], "title": "add_noteArguments"}, "name": "add_note", "outputSchema": {"properties": {"result": {"title": "Result", "type": "string"}}, "required": ["result"], "title": "add_noteOutput", "type": "object"}}, {"description": "Search saved notes by a keyword in the title or body. Returns up to 5 notes, newest first.", "inputSchema": {"type": "object", "properties": {"query": {"title": "Query", "type": "string"}}, "required": ["query"], "title": "search_notesArguments"}, "name": "search_notes", "outputSchema": {"properties": {"result": {"title": "Result", "type": "string"}}, "required": ["result"], "title": "search_notesOutput", "type": "object"}}];
let notes=[{id:1,title:'Birthday',body:'Order a gift and a cake',created:now()},{id:2,title:'Rent',body:'Send it by the 5th',created:now()}],rid=0,log=[],kind='add';
const K={add:{b:'Save a note',go:'Save the note',f:[['title','Title','Book the cab'],['body','Note','Airport, Friday 6 am']]},
find:{b:'Search notes',go:'Search',f:[['query','Word to look for','gift']]},
recent:{b:'Recent notes',go:'Read notes://recent',f:[],h:'This is a resource: data the app can read without the model choosing a tool.'},
list:{b:'List the tools',go:'Ask for the tools',f:[],h:'This is how the app learns which tools exist. The model reads these descriptions.'}};
const like=q=>new RegExp('^'+[...('%'+q+'%')].map(c=>c==='%'?'[^]*':c==='_'?'[^]':c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$','i'); // same as SQL LIKE
const META={'io.modelcontextprotocol/protocolVersion':'2026-07-28','io.modelcontextprotocol/clientInfo':{name:'mcp',version:'0.1.0'},'io.modelcontextprotocol/clientCapabilities':{}},SRV={'io.modelcontextprotocol/serverInfo':{name:'notes',version:''}};
const send=(method,params,short,full)=>{const id=++rid,j={jsonrpc:'2.0',id};
log.push({d:0,s:{...j,method,...(Object.keys(params).length&&{params})},f:{...j,method,params:{...params,_meta:META}}},{d:1,s:{...j,result:short},f:{...j,result:{...full,_meta:SRV}}});log=log.slice(-12)};
const tool=(name,args,t)=>{const content=[{text:t,type:'text'}];send('tools/call',{name,arguments:args},{content},{content,isError:false,resultType:'complete',structuredContent:{result:t}})};
const ACT={add:v=>{notes.push({id:notes.length+1,title:v.title,body:v.body,created:now()});tool('add_note',v,'Saved note: '+v.title)},
find:v=>{const r=like(v.query);tool('search_notes',v,notes.filter(n=>r.test(n.title)||r.test(n.body)).reverse().slice(0,5).map(n=>n.title+': '+n.body).join('\n\n')||'No matching notes.')},
recent:()=>{const contents=[{mimeType:'text/plain',text:[...notes].reverse().slice(0,5).map(n=>`- ${n.title}: ${n.body}`).join('\n'),uri:'notes://recent'}];send('resources/read',{uri:'notes://recent'},{contents},{cacheScope:'private',contents,resultType:'complete',ttlMs:0})},
list:()=>send('tools/list',{},{tools:TOOLS.map(({name,description})=>({name,description}))},{cacheScope:'private',resultType:'complete',tools:TOOLS,ttlMs:0})};
const show=()=>{const full=$('#full').checked,w=$('#wire');
w.innerHTML=log.map(m=>`<div class="msg${m.d?' r':''}" style="--c:var(--${m.d?'grn':'cyan'})"><b>${m.d?'Server replies':'App asks'}</b><pre>${esc(JSON.stringify(full?m.f:m.s,null,2))}</pre></div>`).join('');
const c=w.children;w.scrollTop=c.length>1?c[c.length-2].offsetTop-w.offsetTop:0;
$('#rows').innerHTML=notes.map(n=>`<tr><td>${n.id}</td><td>${esc(n.title)}</td><td>${esc(n.body)}</td><td>${n.created}</td></tr>`).join('')};
const form=()=>{const k=K[kind];
$('#kinds').innerHTML=Object.entries(K).map(([i,x])=>`<button type="button" data-k="${i}" aria-pressed="${i===kind}">${x.b}</button>`).join('');
$('#fields').innerHTML=(k.h?`<p>${k.h}</p>`:'')+k.f.map(([n,l,v])=>`<label for="in-${n}">${l}</label><input id="in-${n}" name="${n}" value="${esc(v)}" maxlength="200" required autocomplete="off">`).join('');$('#send').textContent=k.go};
$('#kinds').onclick=e=>{const b=e.target.closest('button');if(b){kind=b.dataset.k;form();$(`[data-k=${kind}]`).focus()}};
$('#f').onsubmit=e=>{e.preventDefault();ACT[kind](Object.fromEntries(new FormData(e.target)));show()};
$('#full').onchange=show;form();ACT.find({query:'birthday'});show();

/* the visitor's own folder in the config */
const cfg=()=>{const p=$('#path').value.trim()||'C:\\mcp-demo\\notes';
$('#cfg').textContent=JSON.stringify({mcpServers:{notes:{command:'uv',args:['--directory',p,'run','notes_server.py']}}},null,2);
$('#cc').textContent=`claude mcp add notes -- uv --directory ${/\s/.test(p)?`"${p}"`:p} run notes_server.py`};
$('#path').oninput=cfg;cfg();
}
