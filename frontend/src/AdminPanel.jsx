import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function AdminPanel({ token, onChanged }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name,
          description: description,
          price: Number(price),
          stock: Number(stock),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(
          typeof data.detail === "string" ? data.detail : "Could not add product"
        );
        return;
      }
      setMessage(`Added ${data.name}`);
      setName("");
      setDescription("");
      setPrice("");
      setStock("");
      onChanged();
    } catch {
      setMessage("Cannot reach the server");
    }
  }

  return (
    <div style={{ border: "2px solid #06c", padding: 10, marginBottom: 20 }}>
      <h2>Admin: Add product</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />{" "}
        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />{" "}
        <input
          type="number"
          placeholder="Price"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />{" "}
        <input
          type="number"
          placeholder="Stock"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          required
        />{" "}
        <button type="submit">Add product</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default AdminPanel;