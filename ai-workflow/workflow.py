from langchain_openai import ChatOpenAI
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from dotenv import load_dotenv
import os


# load API key from .env file
load_dotenv(dotenv_path="/Users/avanti/Documents/compliance-notes/ai-workflow/.env")

model = ChatGroq(
    groq_api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile"
)

# -------------------- Define State -----------------------------
def initial_state(note):
    return {
        "note": note,
        "summary": "",
        "risk": "",
        "recommendation": ""
    }


# --------------------- Node 1: Summarize ---------------------------
def summarize(state):
    prompt = f"Summarize the following compliance note in 2 concise sentences:\n\n{state['note']}"
    state["summary"] = model.invoke(prompt)
    return state



# --------------------- Node 2: Detect Risk ------------------------------
def detect_risk(state):
    prompt = f"Identify the top 3 regulatory or legal risks in bullet points in this summary:\n\n{state['summary']}"
    state["risk"] = model.invoke(prompt)
    return state


# --------------------- Node 3: Recommend Action ----------------------------
def recommend_action(state):
    prompt = f"Based on this risk, suggest 3 corrective compliance actions in bullet points, short and actionable:\n\n{state['risk']}"
    state["recommendation"] = model.invoke(prompt)
    return state



# --------------------- Build Workflow Graph ---------------------------------
workflow = StateGraph(dict)
workflow.add_node("summarize", summarize)
workflow.add_node("detect_risk", detect_risk)
workflow.add_node("recommend_action", recommend_action)


workflow.set_entry_point("summarize")
workflow.add_edge("summarize", "detect_risk")
workflow.add_edge("detect_risk", "recommend_action")
workflow.add_edge("recommend_action", END)


graph = workflow.compile()



# --------- Test Run ---------
if __name__ == "__main__":
    note = """
    Reviewed privacy impact assessment for customer data handling.
    Missing explicit consent for sharing with third-party analytics vendors.
    GDPR Article 7 compliance may be affected.
    """

    state = initial_state(note)
    result = graph.invoke(state)

    print("\n=== SUMMARY ===")
    print(result["summary"])

    print("\n=== RISK ===")
    print(result["risk"])

    print("\n=== RECOMMENDATION ===")
    print(result["recommendation"])