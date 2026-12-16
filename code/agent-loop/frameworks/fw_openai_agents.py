"""Same agent, OpenAI Agents SDK (pip install openai-agents). Points at local llama-server."""
from agents import Agent, Runner, function_tool, AsyncOpenAI, OpenAIChatCompletionsModel, set_tracing_disabled

set_tracing_disabled(True)  # otherwise it tries to upload traces to OpenAI


@function_tool
def calculate(a: float, b: float) -> float:
    """Add two numbers exactly."""
    return a + b


client = AsyncOpenAI(base_url="http://localhost:8080/v1", api_key="not-needed")
model = OpenAIChatCompletionsModel(model="local", openai_client=client)
agent = Agent(name="helper", instructions="Use tools for maths.", tools=[calculate], model=model)
print(Runner.run_sync(agent, "What is 2418.50 + 1178.82?", max_turns=10).final_output)
