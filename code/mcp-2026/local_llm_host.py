"""A tiny MCP host: your local LLM (LM Studio) + the notes MCP server.

Usage: uv run python local_llm_host.py "Remember this: send the rent by the 5th"
Needs LM Studio's local server running (Developer tab, port 1234) with a model loaded.
"""
import asyncio
import json
import sys
import urllib.request
from pathlib import Path

from mcp import Client
from mcp.client.stdio import StdioServerParameters

sys.stdout.reconfigure(encoding="utf-8")  # Windows console: models like emoji

LLM_URL = "http://localhost:1234/v1/chat/completions"
MODEL = "qwen3.5-4b"  # change this to the model name LM Studio shows you
SERVER = Path(__file__).parent / "notes_server.py"


def ask_llm(messages, tools):
    body = json.dumps({"model": MODEL, "messages": messages, "tools": tools, "temperature": 0.2}).encode()
    req = urllib.request.Request(LLM_URL, body, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)["choices"][0]["message"]


async def main(question: str) -> None:
    params = StdioServerParameters(command=sys.executable, args=[str(SERVER)])
    async with Client(params) as client:
        # 1. MCP: ask the server which tools it has, and give them to the model in OpenAI format
        listed = await client.list_tools()
        tools = [{"type": "function", "function": {"name": t.name, "description": t.description or "",
                                                   "parameters": t.input_schema}} for t in listed.tools]
        print("tools from MCP server:", [t.name for t in listed.tools])
        messages = [{"role": "user", "content": question}]
        for _ in range(5):
            # 2. the model either answers, or asks for a tool call
            msg = ask_llm(messages, tools)
            calls = msg.get("tool_calls") or []
            if not calls:
                print("\nLLM:", msg.get("content", "").strip())
                return
            messages.append({"role": "assistant", "content": msg.get("content") or "", "tool_calls": calls})
            for call in calls:
                name, args = call["function"]["name"], json.loads(call["function"]["arguments"] or "{}")
                print(f"model asks: {name}({args})")
                # 3. the host (this script) runs it through MCP, and the result goes back to the model
                result = await client.call_tool(name, args)
                text = "\n".join(c.text for c in result.content if getattr(c, "text", None))
                print("server says:", text)
                messages.append({"role": "tool", "tool_call_id": call["id"], "content": text})
        print("Stopped after 5 rounds.")


if __name__ == "__main__":
    asyncio.run(main(" ".join(sys.argv[1:]) or "What do my notes say about a birthday?"))
