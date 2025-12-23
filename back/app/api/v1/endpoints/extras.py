from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel
from datetime import datetime
from app.core.database import get_db
from app.models.user import User
from app.models.extras import Announcement, Resource
from app.api.deps import get_current_user

router = APIRouter()

# Schemas
class AnnounceCreate(BaseModel):
    title: str
    content: str
    target_class: str = "Math 1"

class ResourceCreate(BaseModel):
    title: str
    description: str
    url: str
    type: str = "Link"
    target_class: str = "Math 1"

@router.get("/announcements")
def get_announcements(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Announcement).order_by(Announcement.timestamp.desc()).all()

@router.post("/announcements")
def create_announcement(a: AnnounceCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can post announcements")
    
    new_a = Announcement(
        title=a.title,
        content=a.content,
        author_name=current_user.full_name,
        target_class=a.target_class
    )
    db.add(new_a)
    db.commit()
    return {"status": "posted", "id": new_a.id}

@router.get("/resources")
def get_resources(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Resource).order_by(Resource.timestamp.desc()).all()

@router.post("/resources")
def create_resource(r: ResourceCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher":
        raise HTTPException(status_code=403, detail="Only teachers can upload resources")
    
    new_r = Resource(
        title=r.title,
        description=r.description,
        url=r.url,
        type=r.type,
        uploaded_by=current_user.full_name,
        target_class=r.target_class
    )
    db.add(new_r)
    db.commit()
    return {"status": "uploaded", "id": new_r.id}

@router.delete("/announcements/{id}")
def delete_announcement(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    item = db.query(Announcement).filter(Announcement.id == id).first()
    if not item: raise HTTPException(status_code=404)
    db.delete(item)
    db.commit()
    return {"status": "deleted"}

@router.delete("/resources/{id}")
def delete_resource(id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "teacher": raise HTTPException(status_code=403)
    item = db.query(Resource).filter(Resource.id == id).first()
    if not item: raise HTTPException(status_code=404)
    db.delete(item)
    db.commit()
    return {"status": "deleted"}
