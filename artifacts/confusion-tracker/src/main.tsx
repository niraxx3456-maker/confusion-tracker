import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Apply dark mode by default
const stored = localStorage.getItem("theme");
if (stored === "light") {
  document.documentElement.classList.remove("dark");
} else {
  document.documentElement.classList.add("dark");
  if (!stored) localStorage.setItem("theme", "dark");
}

createRoot(document.getElementById("root")!).render(<App />);
