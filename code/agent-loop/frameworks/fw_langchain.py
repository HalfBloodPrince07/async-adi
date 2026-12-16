"""Same agent, LangChain 1.x create_agent (runs on LangGraph). pip install langchain langchain-openai"""
from langchain.agents import create_agent
from langchain_openai import ChatOpenAI


def calculate(a: float, b: float) -> float:
    """Add two numbers exactly."""
    return a + b


llm = ChatOpenAI(model="local", base_url="http://localhost:8080/v1", api_key="not-needed")
agent = create_agent(llm, tools=[calculate], system_prompt="Use tools for maths.")
result = agent.invoke({"messages": [{"role": "user", "content": "What is 2418.50 + 1178.82?"}]})
print(result["messages"][-1].content)
