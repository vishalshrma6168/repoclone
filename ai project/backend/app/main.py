from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .database import Base, SessionLocal, engine
from .models import User
from .routes import router
from .security import hash_password


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    if settings.seed_admin_email and settings.seed_admin_password:
        with SessionLocal() as db:
            if not db.query(User).filter_by(email=settings.seed_admin_email.lower()).first():
                db.add(User(email=settings.seed_admin_email.lower(), full_name="System Administrator", role="admin", password_hash=hash_password(settings.seed_admin_password)))
                db.commit()
    yield


app = FastAPI(title=settings.app_name, version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.allowed_origins, allow_credentials=True, allow_methods=["GET", "POST", "PATCH", "DELETE"], allow_headers=["Authorization", "Content-Type"])
app.include_router(router)


@app.get("/health")
def health():
    return {"status": "ok", "service": settings.app_name}
