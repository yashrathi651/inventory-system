from fastapi import APIRouter, HTTPException
from sqlalchemy.orm import Session
from ..database import SessionLocal
from ..models import Item, InventoryHistory

router = APIRouter()

def db() -> Session:
    return SessionLocal()

@router.post("/add-item")
def add_item(payload: dict):
    d = db()
    item = Item(
        name=payload["name"],
        quantity=int(payload["quantity"]),
        price=float(payload.get("price", 0)),
        category=payload.get("category", "")
    )
    d.add(item)
    d.add(InventoryHistory(item_name=item.name, quantity=item.quantity, action="add"))
    d.commit()
    return {"ok": True}

@router.get("/items")
def get_items():
    d = db()
    items = d.query(Item).all()
    return [
        {
            "id": i.id,
            "name": i.name,
            "quantity": i.quantity,
            "price": i.price,
            "category": i.category,
            "value": i.quantity * i.price
        } for i in items
    ]

@router.put("/update-item/{item_id}")
def update_item(item_id: int, payload: dict):
    d = db()
    item = d.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(404, "Item not found")
    item.quantity = int(payload["quantity"])
    d.add(InventoryHistory(item_name=item.name, quantity=item.quantity, action="update"))
    d.commit()
    return {"ok": True}

@router.delete("/delete-item/{item_id}")
def delete_item(item_id: int):
    d = db()
    item = d.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(404, "Item not found")
    d.add(InventoryHistory(item_name=item.name, quantity=item.quantity, action="delete"))
    d.delete(item)
    d.commit()
    return {"ok": True}

@router.get("/history/{item_name}")
def history(item_name: str):
    d = db()
    rows = d.query(InventoryHistory).filter(
        InventoryHistory.item_name == item_name
    ).all()
    return {"history": [r.quantity for r in rows]}