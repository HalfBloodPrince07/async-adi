"""Step 1: what the model REALLY receives. llama-server turns our JSON (messages + tools)
into one long text prompt using the model's chat template. /apply-template shows it."""
import json, urllib.request

body = {
    "messages": [
        {"role": "user", "content": "What time is it in Mumbai?"},
        {"role": "assistant", "content": "", "tool_calls": [{"id": "call_1", "type": "function",
            "function": {"name": "get_time", "arguments": "{\"city\": \"Mumbai\"}"}}]},
        {"role": "tool", "tool_call_id": "call_1", "content": "09:41 IST"},
    ],
    "tools": [{"type": "function", "function": {"name": "get_time", "description": "Current time in a city",
               "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}}}],
}
req = urllib.request.Request("http://localhost:8080/apply-template", json.dumps(body).encode(),
                             {"Content-Type": "application/json"})
print(json.load(urllib.request.urlopen(req))["prompt"])
