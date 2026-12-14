"""Request-scoped Supabase access using the caller's row-level permissions."""
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials
from postgrest import SyncPostgrestClient

from middleware.auth import security

load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def get_supabase_client(token: str) -> SyncPostgrestClient:
    url = os.environ["SUPABASE_URL"].rstrip("/")
    return SyncPostgrestClient(
        f"{url}/rest/v1",
        headers={
            "apikey": os.environ["SUPABASE_ANON_KEY"],
            "Authorization": f"Bearer {token}",
        },
        timeout=15,
    )


def get_db(credentials: HTTPAuthorizationCredentials = Depends(security)):
    with get_supabase_client(credentials.credentials) as db:
        yield db
