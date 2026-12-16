"""Step 0: one raw request to llama-server. The model does NOT run anything.
It only writes text that says "please call get_time". Run: python step0_raw.py"""
import json, urllib.request

body = {
    "messages": [{"role": "user", "content": "What time is it in Mumbai right now?"}],
    "tools": [{
        "type": "function",
        "function": {
            "name": "get_time",
            "description": "Current time in a city",
            "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]},
        },
    }],
}
req = urllib.request.Request("http://localhost:8080/v1/chat/completions",
                             json.dumps(body).encode(), {"Content-Type": "application/json"})
reply = json.load(urllib.request.urlopen(req))
print(json.dumps(reply["choices"][0], indent=2, ensure_ascii=False))
