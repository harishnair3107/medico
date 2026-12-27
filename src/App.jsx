import { useState } from "react";
import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (isLoggedIn) {
    return <Home />;
  }

  return <Login onLogin={() => setIsLoggedIn(true)} />;
}
