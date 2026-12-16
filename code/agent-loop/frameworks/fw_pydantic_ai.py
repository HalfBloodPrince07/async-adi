"""Same agent, Pydantic AI. pip install pydantic-ai-slim[openai]"""
from pydantic_ai import Agent
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.providers.openai import OpenAIProvider

model = OpenAIChatModel("local", provider=OpenAIProvider(base_url="http://localhost:8080/v1", api_key="not-needed"))
agent = Agent(model, instructions="Use tools for maths.")


@agent.tool_plain
def calculate(a: float, b: float) -> float:
    """Add two numbers exactly."""
    return a + b


print(agent.run_sync("What is 2418.50 + 1178.82?").output)
