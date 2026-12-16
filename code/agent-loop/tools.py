"""The agent's hands. Every tool = a normal Python function + a JSON schema the model reads.
All file and shell work stays inside WORKSPACE, and risky actions ask you first."""
import ast, operator, re, subprocess, urllib.request
from pathlib import Path

WORKSPACE = (Path(__file__).parent / "workspace").resolve()


def _safe(path):                                # sandbox: no ../.. escapes, no C:\Windows
    p = (WORKSPACE / path).resolve()
    if not p.is_relative_to(WORKSPACE):
        raise PermissionError(f"{path} is outside the workspace")
    return p


def _confirm(action):                           # human in the loop for anything that changes things
    return input(f"\n  Allow {action}? [y/N] ").strip().lower() == "y"


def list_files(folder="."):
    if not _safe(folder).is_dir():
        raise FileNotFoundError(f"no folder named {folder}")
    return "\n".join(str(p.relative_to(WORKSPACE)) for p in sorted(_safe(folder).rglob("*")) if p.is_file())


def read_file(path):
    if not _safe(path).is_file():
        raise FileNotFoundError(f"{path} does not exist. Use list_files to see what is there.")
    return _safe(path).read_text(encoding="utf-8")


def write_file(path, content):
    if not _confirm(f"write {path} ({len(content)} chars)"):
        return "User said no. Do not retry; tell the user."
    _safe(path).parent.mkdir(parents=True, exist_ok=True)
    _safe(path).write_text(content, encoding="utf-8")
    return f"Wrote {path}"


_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.USub: operator.neg}


def calculate(expression):                      # no eval(): only + - * / on numbers
    def ev(n):
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)):
            return n.value
        if isinstance(n, ast.BinOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.left), ev(n.right))
        if isinstance(n, ast.UnaryOp) and type(n.op) in _OPS:
            return _OPS[type(n.op)](ev(n.operand))
        raise ValueError("only numbers and + - * / are allowed")
    return ev(ast.parse(expression, mode="eval").body)


def fetch_url(url):
    if not url.startswith(("https://", "http://")):
        raise ValueError("only http(s) URLs are allowed")
    req = urllib.request.Request(url, headers={"User-Agent": "tiny-agent-demo"})
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    text = re.sub(r"<script.*?</script>|<style.*?</style>|<[^>]+>", " ", html, flags=re.S)
    return re.sub(r"\s+", " ", text)[:3000]     # small models drown in long pages


def run_command(command):                       # NOTE: the folder is only the starting point; the y/n is the real guard
    if not _confirm(f"run `{command}`"):
        return "User said no. Do not retry; tell the user."
    r = subprocess.run(command, shell=True, cwd=WORKSPACE, capture_output=True, text=True, timeout=60)
    return f"exit code {r.returncode}\n{r.stdout}{r.stderr}"[-3000:]


def _schema(fn, description, **params):
    props = {k: {"type": t, "description": d} for k, (t, d) in params.items()}
    return {"type": "function", "function": {"name": fn.__name__, "description": description,
            "parameters": {"type": "object", "properties": props, "required": list(params)}}}


SCHEMAS = [
    _schema(list_files, "List all files under a folder of the workspace.", folder=("string", "Folder, '.' for all")),
    _schema(read_file, "Read a text file from the workspace.", path=("string", "Path inside the workspace")),
    _schema(write_file, "Create or overwrite a text file in the workspace.",
            path=("string", "Path inside the workspace"), content=("string", "Full file content")),
    _schema(calculate, "Exact arithmetic. Use this instead of doing maths yourself.",
            expression=("string", "e.g. 1299 + 2400.50 - 100")),
    _schema(fetch_url, "Download a web page and return its visible text (first 3000 chars).",
            url=("string", "Full https URL")),
    _schema(run_command, "Run a shell command inside the workspace folder, e.g. 'python -m pytest -q'.",
            command=("string", "The command to run")),
]
TOOLS = {s["function"]["name"]: globals()[s["function"]["name"]] for s in SCHEMAS}
