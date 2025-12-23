from fastapi import APIRouter
from app.api.v1.endpoints import coach, student, teacher, auth, tools, chat_class, extras, flashcards, mindspace, private_chat

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(extras.router, prefix="/extras", tags=["extras"])
api_router.include_router(student.router, prefix="/students", tags=["students"])
api_router.include_router(tools.router, prefix="/tools", tags=["tools"])
api_router.include_router(chat_class.router, prefix="/class-chat", tags=["class-chat"])
api_router.include_router(coach.router, prefix="/coach", tags=["coach"])
api_router.include_router(flashcards.router, prefix="/flashcards", tags=["flashcards"])
api_router.include_router(teacher.router, prefix="/teacher", tags=["teacher"])
api_router.include_router(mindspace.router, prefix="/mindspace", tags=["mindspace"])
api_router.include_router(private_chat.router, prefix="/messages", tags=["messages"])
