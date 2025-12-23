from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
# Removed OAuth2PasswordBearer as it is in deps
from sqlalchemy.orm import Session
from jose import JWTError, jwt

from app.core.database import get_db
from app.core.config import settings
from app.core.security import create_access_token, get_password_hash, verify_password, ALGORITHM, SECRET_KEY
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, User as UserSchema
from app.schemas.token import Token


from app.api.deps import get_current_user, oauth2_scheme

router = APIRouter()
# oauth2_scheme removed

# get_current_user moved to deps.py

@router.post("/register", response_model=Token)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    if user:
        raise HTTPException(
            status_code=400,
            detail="The user with this username already exists in the system.",
        )
    # Auto-approve teachers for demo simplicity (or check specific email domain in real app)
    # Students are unapproved by default
    is_approved = True if user_in.role == "teacher" else False
    
    user = User(
        email=user_in.email,
        full_name=user_in.full_name,
        hashed_password=get_password_hash(user_in.password),
        role=user_in.role,
        learning_style=user_in.learning_style,
        education_level=user_in.education_level,
        is_approved=is_approved
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    access_token_expires = timedelta(minutes=60)
    access_token = create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "user_role": user.role, 
        "user_id": user.id,
        "is_approved": user.is_approved # Return approval status so frontend knows to block
    }

@router.post("/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=60)
    access_token = create_access_token(
        subject=user.id, expires_delta=access_token_expires
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "user_role": user.role, 
        "user_id": user.id,
        "is_approved": user.is_approved
    }

@router.get("/me", response_model=UserSchema)
def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user
