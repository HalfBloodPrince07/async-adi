"""Same agent, smolagents CodeAgent: the model writes Python instead of JSON tool calls. pip install smolagents[openai]"""
from smolagents import CodeAgent, OpenAIModel, tool


@tool
def calculate(a: float, b: float) -> float:
    """Add two numbers exactly.

    Args:
        a: first number
        b: second number
    """
    return a + b


model = OpenAIModel(model_id="local", api_base="http://localhost:8080/v1", api_key="not-needed")
print(CodeAgent(tools=[calculate], model=model, max_steps=5).run("What is 2418.50 + 1178.82?"))
