"""
JWT Authentication middleware
Verifies Supabase JWT tokens for protected routes
"""
import os
import time
from pathlib import Path
import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from dotenv import load_dotenv

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

security = HTTPBearer()

# Supabase signs user tokens with the project's JWT secret (HS256) or, on newer
# projects, an asymmetric key (ES256/RS256) published at its JWKS endpoint.
SYMMETRIC_ALGORITHMS = ["HS256"]
ASYMMETRIC_ALGORITHMS = ["ES256", "RS256"]
JWKS_CACHE_SECONDS = 600
# Unknown key ids trigger a refetch (key rotation), but no more often than this
JWKS_MIN_REFETCH_SECONDS = 30

_jwks_keys: dict = {}
_jwks_fetched_at: float = 0.0


def _unauthorized(detail: str) -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


async def _fetch_jwks() -> dict:
    global _jwks_keys, _jwks_fetched_at
    supabase_url = os.getenv("SUPABASE_URL", "").rstrip("/")
    if not supabase_url:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="SUPABASE_URL not configured",
        )

    async with httpx.AsyncClient(timeout=10) as client:
        res = await client.get(f"{supabase_url}/auth/v1/.well-known/jwks.json")
        res.raise_for_status()

    _jwks_keys = {key["kid"]: key for key in res.json().get("keys", []) if key.get("kid")}
    _jwks_fetched_at = time.time()
    return _jwks_keys


async def _signing_key(kid: str) -> dict:
    """Public key for this token's key id, from the cached Supabase JWKS."""
    age = time.time() - _jwks_fetched_at
    keys = _jwks_keys
    if age > JWKS_CACHE_SECONDS or (kid not in keys and age > JWKS_MIN_REFETCH_SECONDS):
        try:
            keys = await _fetch_jwks()
        except httpx.HTTPError as e:
            print(f"JWKS fetch failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Could not load token signing keys",
            )

    key = keys.get(kid)
    if not key:
        raise _unauthorized("Token validation failed: unknown signing key")
    return key


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    """
    Validate JWT token from Supabase and extract user info.
    Use as a dependency in protected routes.
    """
    token = credentials.credentials

    try:
        header = jwt.get_unverified_header(token)
        alg = header.get("alg")

        # Signature, expiry and audience are always verified; no unverified fallback
        if alg in SYMMETRIC_ALGORITHMS and os.getenv("SUPABASE_JWT_SECRET"):
            jwt_secret = os.getenv("SUPABASE_JWT_SECRET", "")
            payload = jwt.decode(
                token,
                jwt_secret,
                algorithms=SYMMETRIC_ALGORITHMS,
                audience="authenticated",
                issuer=os.environ["SUPABASE_URL"].rstrip("/") + "/auth/v1",
                options={"require_exp": True, "require_aud": True, "require_iss": True},
            )
        elif alg in ASYMMETRIC_ALGORITHMS:
            key = await _signing_key(header.get("kid", ""))
            payload = jwt.decode(
                token,
                key,
                algorithms=[alg],
                audience="authenticated",
                issuer=os.environ["SUPABASE_URL"].rstrip("/") + "/auth/v1",
                options={"require_exp": True, "require_aud": True, "require_iss": True},
            )
        else:
            raise _unauthorized(f"Token validation failed: unsupported algorithm {alg}")

        user_id = payload.get("sub")
        email = payload.get("email")

        if not user_id:
            raise _unauthorized("Invalid token: no user ID")

        return {
            "id": user_id,
            "email": email,
            "role": payload.get("role", "authenticated"),
        }

    except JWTError as e:
        print(f"JWT Token Validation Error: {e}")
        raise _unauthorized(f"Token validation failed: {str(e)}")
