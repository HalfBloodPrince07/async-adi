{
const P={
model:['Model',"It reads text and writes text. It can ask for a tool, but it never runs one itself."],
memory:['Memory',"The list of messages your code sends on every call. The model remembers nothing between calls."],
loop:['The loop',"Your code. It calls the model, runs the tool the model asked for, adds the result to memory and goes again.",["videos/agent-loop/", "Step through a real one"]],
tools:['Tools',"Normal functions with a description. The model picks one, and your code runs it."],
skills:['Skills',"Folders of instructions that load only when a task needs them.",['videos/','Video in the works']],
mcp:['MCP',"One standard way to plug tools and data into any AI app.",['videos/mcp-2026/','Build an MCP server']]};
const pick=k=>{const [n,t,l]=P[k];$$('.map button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===k));
$('#part').innerHTML=`<p><b>${n}.</b> ${t}${l?` <a href="${l[0]}">${l[1]}</a>`:''}</p>`};
$$('.map button').forEach(b=>{b.onclick=()=>pick(b.dataset.p)});pick('loop');
}
