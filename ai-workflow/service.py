from fastapi import FastAPI
from pydantic import BaseModel
from langgraph.graph import StateGraph, END
from dotenv import load_dotenv
import os
from langchain_groq import ChatGroq

# Load env
load_dotenv(dotenv_path="/Users/avanti/Documents/compliance-notes/ai-workflow/.env")

# Initialize model
model = ChatGroq(
    groq_api_key=os.getenv("GROQ_API_KEY"),
    model_name="llama-3.3-70b-versatile"
)

# Define state
def initial_state(note):
    return {"note": note, "summary": "", "risk": "", "recommendation": ""}

def summarize(state):
    state["summary"] = model.invoke(f"Summarize:\n{state['note']}")
    return state

def detect_risk(state):
    state["risk"] = model.invoke(f"Identify regulatory/legal risks:\n{state['summary']}")
    return state

def recommend_action(state):
    state["recommendation"] = model.invoke(f"Suggest compliance action:\n{state['risk']}")
    return state

workflow = StateGraph(dict)
workflow.add_node("summarize", summarize)
workflow.add_node("detect_risk", detect_risk)
workflow.add_node("recommend_action", recommend_action)

workflow.set_entry_point("summarize")
workflow.add_edge("summarize", "detect_risk")
workflow.add_edge("detect_risk", "recommend_action")
workflow.add_edge("recommend_action", END)

graph = workflow.compile()

# API Setup
app = FastAPI()

class NoteRequest(BaseModel):
    text: str

@app.post("/analyze")
def analyze_compliance(req: NoteRequest):
    state = initial_state(req.text)
    result = graph.invoke(state)
    return {
        "summary": result["summary"],
        "risk": result["risk"],
        "recommendation": result["recommendation"],
    }
