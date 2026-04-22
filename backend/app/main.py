from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .api import inventory, forecast, anomaly   # ✅ ALL imported

app = FastAPI()

# Create tables
Base.metadata.create_all(bind=engine)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(inventory.router)
app.include_router(forecast.router)
app.include_router(anomaly.router)   # ✅ THIS was probably missing

@app.get("/")
def root():
    return {"message": "Backend is running 🚀"}