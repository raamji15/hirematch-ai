from fastapi import APIRouter, HTTPException, Depends

from app.schemas.auth import RegisterSchema, LoginSchema
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_role
)

router = APIRouter()


# =========================
# REGISTER
# =========================
@router.post("/register")
def register(user: RegisterSchema):
    # NOTE: replace this with your DB logic later
    hashed = hash_password(user.password)

    return {
        "email": user.email,
        "hashed_password": hashed,
        "message": "User registered (DB part to be added)"
    }


# =========================
# LOGIN
# =========================
@router.post("/login")
def login(user: LoginSchema):

    # TEMP MOCK USER (replace with DB later)
    fake_db_user = {
        "id": 1,
        "email": user.email,
        "password": hash_password("123456"),  # demo only
        "role": "user"
    }

    if not verify_password(user.password, fake_db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({
        "sub": str(fake_db_user["id"]),
        "role": fake_db_user["role"]
    })

    return {
        "access_token": token,
        "token_type": "bearer"
    }


# =========================
# TEST PROTECTED ROUTE
# =========================
@router.get("/me")
def get_me(user=Depends(get_current_user)):
    return user
