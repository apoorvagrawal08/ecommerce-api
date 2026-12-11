import { useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function errorText(data, fallback) {
    return typeof data.detail === "string" ? data.detail : fallback;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ username: email, password: password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(errorText(data, "Login failed"));
        return;
      }
      localStorage.setItem("token", data.access_token);
      onLogin(data.access_token);
    } catch {
      setMessage("Cannot reach the server");
    }
  }

  async function handleRegister() {
    setMessage("");
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(errorText(data, "Registration failed"));
        return;
      }
      setMessage("Registered! Now click Login.");
    } catch {
      setMessage("Cannot reach the server");
    }
  }

  return (
    <form onSubmit={handleLogin} style={{ marginBottom: 20 }}>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />{" "}
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />{" "}
      <button type="submit">Login</button>{" "}
      <button type="button" onClick={handleRegister}>
        Register
      </button>
      {message && <p>{message}</p>}
    </form>
  );
}

export default Login;