"""Supabase access-token verification shared by HTTP and WebSocket routes."""
from typing import Optional

import httpx
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import settings

security_scheme = HTTPBearer(auto_error=False)


def _verify_supabase_access_token(token: str) -> str:
    if not settings.SUPABASE_URL or not settings.SUPABASE_ANON_KEY:
        raise RuntimeError("Supabase auth is not configured on the API server.")
    response = httpx.get(
        f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user",
        headers={
            "apikey": settings.SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {token}",
        },
        timeout=8.0,
    )
    if response.status_code != 200:
        raise ValueError("Invalid or expired Supabase access token.")
    user = response.json()
    user_id = user.get("id")
    if not user_id:
        raise ValueError("Supabase token did not resolve to a user.")
    return str(user_id)


async def get_current_user_id(
    cred: Optional[HTTPAuthorizationCredentials] = Security(security_scheme),
) -> str:
    if not cred or cred.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization Bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        return _verify_supabase_access_token(cred.credentials)
    except (httpx.HTTPError, ValueError, RuntimeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Supabase access token.",
            headers={"WWW-Authenticate": "Bearer"},
        )


def verify_ws_token(token: Optional[str]) -> Optional[str]:
    if not token:
        return None
    try:
        return _verify_supabase_access_token(token)
    except (httpx.HTTPError, ValueError, RuntimeError):
        return None


def require_path_owner(user_id: str, current_user_id: str = Security(get_current_user_id)) -> str:
    """Reject attempts to address another account's user-scoped resource."""
    if user_id != current_user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="User scope mismatch.")
    return current_user_id
