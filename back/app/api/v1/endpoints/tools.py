from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List
from app.services.llm import llm_service
from app.api.deps import get_current_user

router = APIRouter()

class TopicRequest(BaseModel):
    topic: str

@router.post("/flashcards")
async def get_flashcards(req: TopicRequest, current_user = Depends(get_current_user)):
    cards = await llm_service.generate_flashcards(req.topic)
    return cards

@router.get("/graph")
async def get_knowledge_graph(current_user = Depends(get_current_user)):
    # Mock Graph Data for the "Wow" factor
    # In a real app, this would be computed from user progress
    return {
        "nodes": [
            {"id": "physics", "label": "Physics", "status": "mastered"},
            {"id": "gravity", "label": "Gravity", "status": "in_progress"},
            {"id": "forces", "label": "Forces", "status": "locked"},
            {"id": "energy", "label": "Energy", "status": "locked"},
        ],
        "edges": [
            {"source": "physics", "target": "gravity"},
            {"source": "physics", "target": "forces"},
            {"source": "gravity", "target": "energy"},
        ]
    }
