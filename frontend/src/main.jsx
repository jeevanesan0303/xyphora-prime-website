import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import LoadingScreen from "./components/LoadingScreen/LoadingScreen";
import { PublicProvider } from "./data/content";
import ErrorBoundary from "./components/ErrorBoundary";
import DisableInspect from "./components/DisableInspect";
createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <BrowserRouter>
      <PublicProvider>
        <App />
        <LoadingScreen />
      </PublicProvider>
    </BrowserRouter>
    <DisableInspect />
  </ErrorBoundary>,
);
