{
/* the agent stepper: tool calls and token counts from the run in the video */
const LOOP=["def agent(task):", "    messages = [{\"role\": \"system\", \"content\": SYSTEM}, {\"role\": \"user\", \"content\": task}]", "    for step in range(1, MAX_STEPS + 1):", "        msg = ask_model(messages)               # 1. think: the model decides", "        calls = msg.get(\"tool_calls\") or []", "        if not calls:                           # 2. no tool call = final answer", "            return msg.get(\"content\", \"\")", "        messages.append({\"role\": \"assistant\", \"content\": msg.get(\"content\") or \"\", \"tool_calls\": calls})", "        print(f\"step {step}:\")", "        for call in calls:                      # 3. act: WE run the tool, not the model", "            result = run_tool(call)", "            print(f\"     {result[:200]!r}\")", "            messages.append({\"role\": \"tool\", \"tool_call_id\": call[\"id\"], \"content\": result[:4000]})", "    return f\"Stopped: hit MAX_STEPS ({MAX_STEPS}) without finishing.\""],FIRST=39;
const CART='def total(prices, discount_percent=0):\n    """Sum the prices, then take discount_percent off."""\n    subtotal = sum(prices)\n    return round(subtotal - subtotal * discount_percent, 2)';
const RUN=[
{t:743,n:'list_files',a:"{'folder': 'shop'}",r:'shop\\cart.py\nshop\\test_cart.py',w:'It starts by looking around.'},
{t:796,n:'run_command',a:"{'command': 'cd shop && python -m pytest -v'}",q:'run `cd shop && python -m pytest -v`',r:'exit code 1\n…\nAssertionError: -3150 != 315\n1 failed, 1 passed',w:'It wants to see the failing test.',d:'The test fails. The error goes into memory, so the model can read it.'},
{t:1507,n:'read_file',a:"{'path': 'shop/cart.py'}",r:CART,w:'Now it reads the code.',d:'The bug is in the last line: the discount is used as 10, not 10%.'},
{t:1597,n:'write_file',a:"{'path': 'shop/cart.py', 'content': …}",q:'write shop/cart.py (190 chars)',r:'Wrote shop/cart.py',w:'It found the bug. The new code divides the discount by 100.',d:'The fix is saved, but nothing is proved yet.'},
{t:1709,n:'run_command',a:"{'command': 'cd shop && python -m pytest -v'}",q:'run `cd shop && python -m pytest -v`',r:'exit code 0\n…\n2 passed',w:'It runs the tests again to check its own work.',d:'Exit code 0. The tests pass.'},
{t:2294,x:"Fixed the bug in `shop/cart.py`. The issue was that the discount percentage wasn't being divided by 100 before being applied to the subtotal.\n…\nAll tests now pass."}];
const C={system:'var(--lav)',user:'var(--cyan)',assistant:'var(--yel)',tool:'var(--grn)'};
const MSG=[['system',"You are a helpful assistant on the user's computer. Use the tools to act; never guess file contents. …"],['user','The tests in the shop folder are failing. Run them, find the bug, fix it, and run them again to prove it.']];
const PH=[{say:'The memory starts with two messages: the system prompt and your task.',l:[40],m:2,k:0}]; // l: code lines, m: messages in memory, k: model calls so far
RUN.forEach((s,i)=>{const m=2+i*2;
if(s.x){PH.push({say:'No tool call this time, so this is the final answer. The loop ends.',l:[42,43,44,45],m,k:i+1,end:s.x});return}
MSG.push(['assistant',`${s.n}(${s.a})`],['tool',s.r]);
PH.push({say:`Step ${i+1}. ${s.w} The model asks for <code>${s.n}</code>.`,l:[42,43],m,k:i+1,want:i});
PH.push({say:s.q?`The model wants to use <code>${s.n}</code>. This one can change things, so your code asks you first.`:`Your code runs <code>${s.n}</code>. The model never runs anything itself.`,l:[46,48,49],m:m+1,k:i+1,q:s.q});
PH.push({say:s.d||'The result goes into memory, and the loop starts again.',l:[51],m:m+2,k:i+1})});
let at=1,no=false,timer=0;
$('#loop').innerHTML=LOOP.map((l,i)=>`<div data-l="${i+FIRST}"><u>${i+FIRST}</u>  ${py(l)}</div>`).join('');
const card=([r,t],fresh)=>`<div class="m${fresh?' new':''}" style="--c:${C[r]}"><b>${r}</b><pre>${esc(t)}</pre></div>`;
const draw=()=>{const p=PH[at],prev=at?PH[at-1].m:0;
$('#say').innerHTML='<span>'+(no?'You said no, so nothing runs. The model reads your answer instead of a result, and it should stop and tell you. Press Back to choose again.':p.say)+'</span>';
for(const d of $('#loop').children)d.classList.toggle('on',p.l.includes(+d.dataset.l));
let h=MSG.slice(0,p.m).map((x,i)=>card(x,i>=prev)).join('');
if(p.want!=null)h+=`<div class="m say" style="--c:var(--yel)"><b>The model replies</b><pre>${esc(RUN[p.want].n+'('+RUN[p.want].a+')')}</pre></div>`;
if(no)h+=card(['tool','User said no. Do not retry; tell the user.'],true);
if(p.end)h+=`<div class="m new" style="--c:var(--grn)"><b>Final answer</b><pre>${esc(p.end)}</pre></div>`;
const box=$('#mem');box.innerHTML=h;box.scrollTop=box.scrollHeight;
$('#count').textContent=(p.m+(no?1:0))+' messages';
$('#ask').hidden=!p.q||no;if(p.q)$('#ask p').textContent='Allow '+p.q+'?';
$('#bars').innerHTML=RUN.map((s,i)=>`<div class="bar${i<p.k?'':' off'}">Call ${i+1}<span style="width:${(s.t/2294*100).toFixed(1)}%">${i<p.k?s.t.toLocaleString('en-US'):''}</span></div>`).join('');
const sum=RUN.slice(0,p.k).reduce((a,s)=>a+s.t,0);$('#tot').textContent=sum?sum.toLocaleString('en-US')+' in total so far':'';
const last=at===PH.length-1;$('#back').disabled=!at&&!no;$('#next').disabled=$('#play').disabled=last||no;$('#play').textContent=timer?'Pause':'Play'};
const stop=()=>{clearInterval(timer);timer=0};
const step=d=>{no=false;at=Math.max(0,Math.min(PH.length-1,at+d));if(at===PH.length-1)stop();draw()};
$('#next').onclick=()=>{stop();step(1)};$('#yes').onclick=()=>{stop();step(1);$('#next').focus()};
$('#back').onclick=()=>{stop();if(no){no=false;draw()}else step(-1)};$('#no').onclick=()=>{stop();no=true;draw();$('#back').focus()};
$('#again').onclick=()=>{stop();no=false;at=0;draw()};
$('#play').onclick=()=>{if(timer)stop();else timer=setInterval(()=>step(1),3200);draw()};
draw();

}
