from pydantic import BaseModel

class AlertCreate(BaseModel):
    title: str
    message: str

class SafeRouteCreate(BaseModel):
    start: str
    end: str
    risk_level: str

class IncidentCreate(BaseModel):
    user_email: str
    category: str
    description: str
