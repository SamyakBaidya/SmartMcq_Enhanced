from fastapi import FastAPI, Depends
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession
from sqlmodel.ext.asyncio.engine import create_async_engine
from sqlmodel.ext.asyncio.session import async_sessionmaker
import os

from .router import router

POSTGRES_DSN = os.getenv(
    "POSTGRES_DSN",
    "postgresql+asyncpg://smartmcq:smartpass@postgres:5432/smartdb"
)

engine = create_async_engine(POSTGRES_DSN, echo=False, future=True)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

app = FastAPI(title="Safety Service")

async def get_session():
    async with SessionLocal() as session:
        yield session

@app.on_event("startup")
async def on_startup():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)

app.include_router(
    router,
    prefix="/safety",
    dependencies=[Depends(get_session)]
)
