from typing import List

# Mock Knowledge Base for Physics/Science (The default demo topic)
KNOWLEDGE_BASE = [
    {
        "topic": "gravity",
        "content": "Gravity is a fundamental interaction which causes mutual attraction between all things that have mass or energy. On Earth, gravity gives weight to physical objects, and the Moon's gravity causes the ocean tides."
    },
    {
        "topic": "physics",
        "content": "Physics is the natural science that studies matter, its fundamental constituents, its motion and behavior through space and time, and the related entities of energy and force."
    }
]

class RAGService:
    def retrieve(self, query: str) -> str:
        # Simple keyword matching for hackathon speed
        # In production -> embedding search (ChromaDB)
        query_lower = query.lower()
        results = []
        for item in KNOWLEDGE_BASE:
            if item["topic"] in query_lower or any(word in query_lower for word in item["content"].lower().split() if len(word) > 5):
                results.append(item["content"])
        
        if not results:
            return ""
        
        return "\n".join(results[:2]) # Top 2 context items

rag_service = RAGService()
