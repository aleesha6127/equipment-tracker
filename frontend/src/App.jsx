import { useState, useEffect, useCallback } from "react";

import Login from "./components/Login";
import Dashboard from "./Dashboard";

import "./App.css";

function App() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("token")
  );

  // Handle successful login
  const handleLogin = (newToken) => {
    sessionStorage.setItem("token", newToken);
    setToken(newToken);
  };

  // Handle logout
  const handleLogout = useCallback(() => {
    sessionStorage.removeItem("token");
    setToken(null);
  }, []);

  // Handle expired login sessions
  useEffect(() => {
    window.addEventListener("auth:expired", handleLogout);

    return () => {
      window.removeEventListener("auth:expired", handleLogout);
    };
  }, [handleLogout]);

  // Show dashboard if logged in
  return token ? (
    <Dashboard
      token={token}
      onLogout={handleLogout}
    />
  ) : (
    <Login onLogin={handleLogin} />
  );
}

export default App;