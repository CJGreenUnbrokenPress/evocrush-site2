/* Copyright (c) 2026 Unbroken Press LLC. All Rights Reserved. */
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { ErrorBoundary } from "./components/ErrorBoundary.tsx";
import "./fortuneParlor";
import "./carnivalMidway";
import "./sanctumSatchel";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
