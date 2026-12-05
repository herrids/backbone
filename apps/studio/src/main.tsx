import { createRoot } from "react-dom/client";
import { App } from "./builder/app";
import "./style.css";

createRoot(document.querySelector("#app")!).render(<App />);
