from sqlmodel import SQLModel, Field
from typing import Optional
from datetime import datetime

class Alert(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    message: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class SafeRoute(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    start: str
    end: str
    risk_level: str   # "low", "medium", "high"

class IncidentReport(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_email: str
    category: str      # assault, theft, suspicious activity, etc.
    description: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
