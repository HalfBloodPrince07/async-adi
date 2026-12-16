"""A complete AI agent in ~60 lines. No framework: just a loop, a model and tools.
Run: python agent.py "your task"     (needs llama-server on port 8080)"""
import json, sys, urllib.request
from tools import TOOLS, SCHEMAS

URL = "http://localhost:8080/v1/chat/completions"
MAX_STEPS = 5   # lowered so the bug shows fast
tokens_sent = 0
SYSTEM = ("You are a helpful assistant on the user's computer. Use the tools to act; "
          "never guess file contents. When the task is done, reply with a short summary.")


def ask_model(messages):
    global tokens_sent
    body = json.dumps({"messages": messages, "tools": SCHEMAS, "temperature": 0.2}).encode()
    req = urllib.request.Request(URL, body, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        reply = json.load(r)
    tokens_sent += reply["usage"]["prompt_tokens"]     # every step re-sends the WHOLE conversation
    print(f"[model read {reply['usage']['prompt_tokens']} tokens]")
    return reply["choices"][0]["message"]


def run_tool(call):
    name = call["function"]["name"]
    try:
        args = json.loads(call["function"]["arguments"] or "{}")
    except json.JSONDecodeError:
        return f"Error: arguments were not valid JSON: {call['function']['arguments']}"
    if name not in TOOLS:
        return f"Error: no tool named {name}. Available: {', '.join(TOOLS)}"
    print(f"  -> {name}({args})")
    try:
        return str(TOOLS[name](**args))
    except Exception as e:                      # errors go back to the model, not to a crash
        return f"Error: {type(e).__name__}: {e}"


def agent(task):
    for step in range(1, MAX_STEPS + 1):
        messages = [{"role": "system", "content": SYSTEM}, {"role": "user", "content": task}]
        msg = ask_model(messages)               # 1. think: the model decides
        calls = msg.get("tool_calls") or []
        if not calls:                           # 2. no tool call = final answer
            return msg.get("content", "")
        messages.append({"role": "assistant", "content": msg.get("content") or "", "tool_calls": calls})
        print(f"step {step}:")
        for call in calls:                      # 3. act: WE run the tool, not the model
            result = run_tool(call)
            print(f"     {result[:200]!r}")
            messages.append({"role": "tool", "tool_call_id": call["id"], "content": result[:4000]})
    return f"Stopped: hit MAX_STEPS ({MAX_STEPS}) without finishing."


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print("\nAGENT:", agent(" ".join(sys.argv[1:]) or "What files are in my workspace?"))
    print(f"(tokens sent to the model in total: {tokens_sent})")
