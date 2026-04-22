import { useEffect, useState } from "react";

export default function Home() {
  const API = "http://localhost:8000";

  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");

  const [forecast, setForecast] = useState({});
  const [anomaly, setAnomaly] = useState({});
  const [history, setHistory] = useState({});

  // ================= FETCH =================
  const fetchItems = async () => {
    const res = await fetch(`${API}/items`);
    const data = await res.json();
    setItems(data || []);
  };

  useEffect(() => {
    fetchItems();
    const interval = setInterval(fetchItems, 3000);
    return () => clearInterval(interval);
  }, []);

  // ================= CRUD =================
  const addItem = async () => {
    if (!name || !qty || !price || !category) return;

    await fetch(
      `${API}/add-item?name=${name}&quantity=${qty}&price=${price}&category=${category}`,
      { method: "POST" }
    );

    setName("");
    setQty("");
    setPrice("");
    setCategory("");
    fetchItems();
  };

  const deleteItem = async (id) => {
    if (!confirm("Delete this item?")) return;

    await fetch(`${API}/delete-item/${id}`, { method: "DELETE" });
    fetchItems();
  };

  const updateItem = async (id) => {
    const newQty = prompt("Enter new quantity:");
    if (!newQty) return;

    await fetch(`${API}/update-item/${id}?quantity=${newQty}`, {
      method: "PUT",
    });

    fetchItems();
  };

  // ================= ANALYTICS =================
  const getForecast = async (name) => {
    const res = await fetch(`${API}/forecast/${name}`);
    const data = await res.json();
    setForecast((prev) => ({
      ...prev,
      [name]: data.predicted_demand || data.predicted,
    }));
  };

  const getAnomaly = async (name) => {
    const res = await fetch(`${API}/anomaly/${name}`);
    const data = await res.json();
    setAnomaly((prev) => ({
      ...prev,
      [name]: data.anomaly,
    }));
  };

  const getHistory = async (name) => {
    const res = await fetch(`${API}/history/${name}`);
    const data = await res.json();
    setHistory((prev) => ({
      ...prev,
      [name]: data,
    }));
  };

  // ================= HELPERS =================
  const getColor = (q) => {
    if (q < 20) return "#ef4444";
    if (q < 50) return "#f59e0b";
    return "#22c55e";
  };

  const totalItems = items.length;
  const lowStock = items.filter((i) => i.quantity < 20).length;

  const totalValue = items.reduce((acc, i) => acc + i.value, 0);

  // ================= UI =================
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      
      {/* SIDEBAR */}
      <div style={{ width: 220, background: "#111", color: "white", padding: 20 }}>
        <h2>📦 Inventory</h2>
        <p style={{ color: "red", marginTop: 20 }}>Dashboard</p>
        <p>Inventory</p>
        <p>Reports</p>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, padding: 20, background: "#f3f4f6" }}>
        <h1>Dashboard</h1>

        {/* CARDS */}
        <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
          <Card title="Total Items" value={totalItems} />
          <Card title="Low Stock" value={lowStock} color="red" />
          <Card title="Total Value" value={`₹${totalValue}`} />
        </div>

        {/* ADD ITEM */}
        <div style={box}>
          <h3>Add Item</h3>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
          <input placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} />
          <input placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} />
          <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
          <button onClick={addItem}>Add</button>
        </div>

        {/* INVENTORY */}
        <div style={box}>
          <h3>Inventory</h3>

          {items.map((item) => (
            <div key={item.id} style={{ marginBottom: 25 }}>
              
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <b>{item.name}</b> — {item.quantity} (₹{item.value})
                  {anomaly[item.name] && (
                    <span style={{ color: "red", marginLeft: 10 }}>
                      ⚠️ Anomaly
                    </span>
                  )}
                </div>

                <div>
                  Forecast: {forecast[item.name] || "-"}
                </div>
              </div>

              {/* BUTTONS */}
              <div style={{ marginTop: 5 }}>
                <button onClick={() => deleteItem(item.id)}>Delete</button>
                <button onClick={() => updateItem(item.id)}>Update</button>
                <button onClick={() => getForecast(item.name)}>Forecast</button>
                <button onClick={() => getAnomaly(item.name)}>Anomaly</button>
                <button onClick={() => getHistory(item.name)}>History</button>
              </div>

              {/* HISTORY DISPLAY */}
              {history[item.name] && (
                <div style={{ marginTop: 5, fontSize: 12 }}>
                  History:{" "}
                  {history[item.name].map((h, i) => (
                    <span key={i}>
                      {h.qty} ({h.action}) →
                    </span>
                  ))}
                </div>
              )}

              {/* BAR */}
              <div
                style={{
                  height: 8,
                  width: item.quantity * 3,
                  background: getColor(item.quantity),
                  marginTop: 8,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ===== COMPONENTS =====
const Card = ({ title, value, color }) => (
  <div style={{
    background: "white",
    padding: 20,
    borderRadius: 10,
    width: 200
  }}>
    <h4>{title}</h4>
    <p style={{ fontSize: 22, fontWeight: "bold", color: color || "black" }}>
      {value}
    </p>
  </div>
);

const box = {
  background: "white",
  padding: 20,
  borderRadius: 10,
  marginBottom: 20,
};