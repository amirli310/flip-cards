import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import WorldClock from "./WorldClock.tsx";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <>
    <WorldClock />
    <App />
  </>
);
