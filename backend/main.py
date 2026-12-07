"""Starting point of the backend. Run with:  uvicorn main:app --reload"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import models  # noqa: F401  (needed so the tables are known before create_all)
from config import CORS_ORIGINS, UPLOAD_DIR
from database import Base, engine
from routers import admin, auth, complaints, maintenance

# Creates all tables automatically if they do not exist yet.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Public Infrastructure Asset Monitoring System",
    description="Backend API: citizens report infrastructure problems, admins verify "
                "and assign them, maintenance workers fix them.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Uploaded images are available at http://127.0.0.1:8000/uploads/<filename>
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")

app.include_router(auth.router)
app.include_router(complaints.router)
app.include_router(admin.router)
app.include_router(maintenance.router)


@app.get("/", tags=["Health"])
def home():
    return {"message": "Infrastructure Monitoring API is running. Open /docs to test it."}
