from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Any
from app.api.deps import get_db, get_current_user
from app.models.user import User
from app.models.flashcards import FlashcardDeck, Flashcard
from pydantic import BaseModel

router = APIRouter()

class CardCreate(BaseModel):
    front: str
    back: str

class DeckCreate(BaseModel):
    title: str
    subject: str

class CardOut(BaseModel):
    id: int
    front: str
    back: str
    class Config:
        orm_mode = True

class DeckOut(BaseModel):
    id: int
    title: str
    subject: str
    cards: List[CardOut] = []
    class Config:
        orm_mode = True

@router.get("/decks", response_model=List[DeckOut])
def get_my_decks(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(FlashcardDeck).filter(FlashcardDeck.user_id == current_user.id).all()

@router.post("/decks", response_model=DeckOut)
def create_deck(deck_in: DeckCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    deck = FlashcardDeck(**deck_in.dict(), user_id=current_user.id)
    db.add(deck)
    db.commit()
    db.refresh(deck)
    return deck

@router.post("/decks/{deck_id}/cards", response_model=CardOut)
def add_card(deck_id: int, card_in: CardCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    deck = db.query(FlashcardDeck).filter(FlashcardDeck.id == deck_id, FlashcardDeck.user_id == current_user.id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    
    card = Flashcard(**card_in.dict(), deck_id=deck_id)
    db.add(card)
    db.commit()
    db.refresh(card)
    return card

@router.delete("/decks/{deck_id}")
def delete_deck(deck_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    deck = db.query(FlashcardDeck).filter(FlashcardDeck.id == deck_id, FlashcardDeck.user_id == current_user.id).first()
    if not deck:
        raise HTTPException(status_code=404, detail="Deck not found")
    db.delete(deck)
    db.commit()
    return {"status": "deleted"}
