import { useEffect, useState } from "react";
import Login from "./Login";
import AdminPanel from "./AdminPanel";

const API_URL = import.meta.env.VITE_API_URL;

function errorText(data, fallback) {
  return typeof data.detail === "string" ? data.detail : fallback;
}

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [me, setMe] = useState(null);

  function reload() {
    setVersion((v) => v + 1);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setCart([]);
    setOrders([]);
    setMe(null);
  }

  function sessionExpired() {
    handleLogout();
    setMessage("Session expired. Please login again.");
  }

  // Products
  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => {
        if (!res.ok) throw new Error("Could not load products");
        return res.json();
      })
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message));
  }, [version]);

  // Cart
  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/cart`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          setToken(null);
          return;
        }
        setCart(await res.json());
      })
      .catch(() => setError("Could not load cart"));
  }, [token, version]);

  // Orders
  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          setToken(null);
          return;
        }
        setOrders(await res.json());
      })
      .catch(() => setError("Could not load orders"));
  }, [token, version]);

  // Who am I? (to know if I'm an admin)
  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.ok) setMe(await res.json());
      })
      .catch(() => {});
  }, [token]);

  async function addToCart(productId) {
    setMessage("");
    setSuccess("");
    const res = await fetch(`${API_URL}/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ product_id: productId, quantity: 1 }),
    });
    if (res.status === 401) return sessionExpired();
    if (!res.ok) {
      const data = await res.json();
      setMessage(errorText(data, "Could not add to cart"));
      return;
    }
    reload();
  }

  async function removeFromCart(itemId) {
    setMessage("");
    setSuccess("");
    const res = await fetch(`${API_URL}/cart/${itemId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) return sessionExpired();
    reload();
  }

  async function checkout() {
    setMessage("");
    setSuccess("");
    const res = await fetch(`${API_URL}/orders/checkout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) return sessionExpired();
    const data = await res.json();
    if (!res.ok) {
      setMessage(errorText(data, "Checkout failed"));
      return;
    }
    setSuccess(`Order #${data.id} placed! Total: ₹${data.total}`);
    reload();
  }

  const total = cart.reduce(
    (sum, item) => sum + item.quantity * item.product.price,
    0
  );

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>My Store</h1>

      {token ? (
        <p>
          You are logged in{me ? ` as ${me.email}` : ""}.{" "}
          <button onClick={handleLogout}>Logout</button>
        </p>
      ) : (
        <Login onLogin={setToken} />
      )}

      {message && <p style={{ color: "crimson" }}>{message}</p>}
      {success && <p style={{ color: "green" }}>{success}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {token && (
        <div style={{ border: "2px solid #333", padding: 10, marginBottom: 20 }}>
          <h2>My Cart</h2>
          {cart.length === 0 && <p>Your cart is empty.</p>}
          {cart.map((item) => (
            <p key={item.id}>
              {item.product.name} × {item.quantity} = ₹
              {item.quantity * item.product.price}{" "}
              <button onClick={() => removeFromCart(item.id)}>Remove</button>
            </p>
          ))}
          {cart.length > 0 && (
            <>
              <h3>Total: ₹{total}</h3>
              <button onClick={checkout}>Checkout</button>
            </>
          )}
        </div>
      )}

      {token && (
        <div style={{ border: "2px solid #888", padding: 10, marginBottom: 20 }}>
          <h2>My Orders</h2>
          {orders.length === 0 && <p>No orders yet.</p>}
          {[...orders].reverse().map((order) => (
            <div key={order.id} style={{ marginBottom: 12 }}>
              <strong>
                Order #{order.id} · ₹{order.total} ·{" "}
                {new Date(order.created_at).toLocaleString()}
              </strong>
              {order.items.map((item) => (
                <div key={item.id}>
                  {item.product.name} × {item.quantity} @ ₹{item.price}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {me?.is_admin && <AdminPanel token={token} onChanged={reload} />}

      <h2>Products</h2>
      {products.map((p) => (
        <div
          key={p.id}
          style={{ border: "1px solid #ccc", padding: 10, marginBottom: 10 }}
        >
          <h3>{p.name}</h3>
          <p>{p.description}</p>
          <p>
            ₹{p.price} · Stock: {p.stock}
          </p>
          {token && (
            <button onClick={() => addToCart(p.id)} disabled={p.stock === 0}>
              {p.stock === 0 ? "Out of stock" : "Add to cart"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

export default App;