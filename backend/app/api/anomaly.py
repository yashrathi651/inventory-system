from fastapi import APIRouter
from sqlalchemy.orm import Session
from ..database import SessionLocal
from ..models import InventoryHistory

router = APIRouter()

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
            "reason": "Not enough data"
        }

    avg = sum(history[:-1]) / (len(history) - 1)
    latest = history[-1]

    if latest < 0.5 * avg:
        return {
            "item": item_name,
            "anomaly": True,
            "latest": latest,
            "average": avg,
            "message": "⚠️ Possible stock shrinkage detected!"
        }

    return {
        "item": item_name,
        "anomaly": False,
        "latest": latest,
        "average": avg
    }