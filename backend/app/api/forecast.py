from fastapi import APIRouter
from sqlalchemy.orm import Session
from ..database import SessionLocal
from ..models import InventoryHistory
from ..services.forecasting import simple_forecast

router = APIRouter()


# ✅ FORECAST
@router.get("/forecast/{item_name}")
def get_forecast(item_name: str):
    db: Session = SessionLocal()

    records = db.query(InventoryHistory).filter(
        InventoryHistory.item_name == item_name
    ).all()

    history = [r.quantity for r in records]

    prediction = simple_forecast(history)

    return {
        "item": item_name,
        "history": history,
        "predicted_demand": prediction
    }


# ✅ ANOMALY DETECTION (ADD THIS)
@router.get("/anomaly/{item_name}")
def detect_anomaly(item_name: str):
    db: Session = SessionLocal()

    records = db.query(InventoryHistory).filter(
        InventoryHistory.item_name == item_name
    ).all()

    history = [r.quantity for r in records]

    if len(history) < 2:
        return {
            "item": item_name,
            "anomaly": False,
            "latest": history[-1] if history else 0,
            "average": 0
        }

    latest = history[-1]
    avg = sum(history[:-1]) / len(history[:-1])

    anomaly = latest < (avg * 0.5)

    return {
        "item": item_name,
        "anomaly": anomaly,
        "latest": latest,
        "average": avg
    }