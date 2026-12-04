from fastapi import APIRouter, Cookie, Depends, Header, HTTPException, Response, status
from pydantic import BaseModel, Field

from app import config
from app.security import (
    create_gm_session_token,
    is_auth_required,
    is_gm_authenticated,
    is_valid_gm_key,
    rate_limit_login,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginIn(BaseModel):
    password: str = Field(min_length=1, max_length=200)


class AuthStatusOut(BaseModel):
    authRequired: bool
    authenticated: bool


@router.get("/status", response_model=AuthStatusOut)
def auth_status(
    authorization: str | None = Header(default=None),
    x_gm_key: str | None = Header(default=None, alias="X-GM-Key"),
    session_cookie: str | None = Cookie(default=None, alias=config.SESSION_COOKIE_NAME),
):
    return AuthStatusOut(
        authRequired=is_auth_required(),
        authenticated=is_gm_authenticated(authorization, x_gm_key, session_cookie),
    )


@router.post("/login", response_model=AuthStatusOut, dependencies=[Depends(rate_limit_login)])
def login_gm(payload: LoginIn, response: Response):
    if not is_valid_gm_key(payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Senha do Mestre incorreta.",
        )

    token = create_gm_session_token()
    is_prod = config.APP_ENV == "production"
    response.set_cookie(
        key=config.SESSION_COOKIE_NAME,
        value=token,
        max_age=config.SESSION_TTL_SECONDS,
        httponly=True,
        secure=is_prod,
        samesite="none" if is_prod else "lax",
        path="/",
    )
    return AuthStatusOut(authRequired=is_auth_required(), authenticated=True)


@router.post("/logout", response_model=AuthStatusOut)
def logout_gm(response: Response):
    response.delete_cookie(key=config.SESSION_COOKIE_NAME, path="/")
    return AuthStatusOut(authRequired=is_auth_required(), authenticated=not is_auth_required())
