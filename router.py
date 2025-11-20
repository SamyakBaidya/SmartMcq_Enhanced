from fastapi import APIRouter
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession

from .models import Alert, SafeRoute, IncidentReport
from .schemas import AlertCreate, SafeRouteCreate, IncidentCreate

router = APIRouter()

# ----- ALERTS -----
@router.post("/alerts")
async def create_alert(data: AlertCreate, session: AsyncSession):
    alert = Alert(**data.dict())
    session.add(alert)
    await session.commit()
    await session.refresh(alert)
    return alert

@router.get("/alerts")
async def list_alerts(session: AsyncSession):
    result = await session.exec(select(Alert))
    return result.all()

# ----- SAFE ROUTES -----
@router.post("/routes")
async def create_route(data: SafeRouteCreate, session: AsyncSession):
    route = SafeRoute(**data.dict())
    session.add(route)
    await session.commit()
    await session.refresh(route)
    return route

@router.get("/routes")
async def list_routes(session: AsyncSession):
    result = await session.exec(select(SafeRoute))
    return result.all()

# ----- INCIDENT REPORTS -----
@router.post("/incidents")
async def create_incident(data: IncidentCreate, session: AsyncSession):
    incident = IncidentReport(**data.dict())
    session.add(incident)
    await session.commit()
    await session.refresh(incident)
    return incident

@router.get("/incidents")
async def list_incidents(session: AsyncSession):
    result = await session.exec(select(IncidentReport))
    return result.all()
