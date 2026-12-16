# notes_server.py
import sys
import sqlite3
from contextlib import contextmanager
from pathlib import Path

from mcp.server import MCPServer

mcp = MCPServer("notes")

# Absolute path: the server may be launched from any folder
DB = Path(__file__).parent / "notes.db"


@contextmanager
def db():
    """Open the database, commit on success, and always close it."""
    conn = sqlite3.connect(DB)
    try:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS notes ("
            "id INTEGER PRIMARY KEY, title TEXT, body TEXT, "
            "created TEXT DEFAULT CURRENT_TIMESTAMP)"
        )
        yield conn
        conn.commit()
    finally:
        conn.close()


@mcp.tool()
async def add_note(title: str, body: str) -> str:
    """Save a note. Use this when the user asks you to remember something."""
    print("debug: saving", title, file=sys.stderr)
    with db() as conn:
        conn.execute("INSERT INTO notes (title, body) VALUES (?, ?)", (title, body))
    return f"Saved note: {title}"


@mcp.tool()
async def search_notes(query: str) -> str:
    """Search saved notes by a keyword in the title or body. Returns up to 5 notes, newest first."""
    with db() as conn:
        rows = conn.execute(
            "SELECT title, body FROM notes WHERE title LIKE ? OR body LIKE ? "
            "ORDER BY id DESC LIMIT 5",
            (f"%{query}%", f"%{query}%"),
        ).fetchall()
    if not rows:
        return "No matching notes."
    return "\n\n".join(f"{t}: {b}" for t, b in rows)


@mcp.resource("notes://recent")
def recent_notes() -> str:
    """The 5 most recent notes."""
    with db() as conn:
        rows = conn.execute("SELECT title, body FROM notes ORDER BY id DESC LIMIT 5").fetchall()
    return "\n".join(f"- {t}: {b}" for t, b in rows) or "No notes yet."


@mcp.prompt()
def summarize_notes(topic: str) -> str:
    """Ask the model to summarize everything saved about a topic."""
    return f"Search my notes for '{topic}' and give me a short summary with dates."


if __name__ == "__main__":
    mcp.run(transport="stdio")
