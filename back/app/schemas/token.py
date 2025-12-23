from typing import Optional
from pydantic import BaseModel

class Token(BaseModel):
    access_token: str
    token_type: str
    user_role: str
    user_id: int
    is_approved: bool = True

class TokenData(BaseModel):
    email: Optional[str] = None
