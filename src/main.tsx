import React from "react";
import ReactDOM from "react-dom/client";
import "@/customize-styles/tailwind.css";
import "@/customize-styles/authen-page-style.css";
import "@/customize-styles/dashboard.css";
import App from "./App";
import { AuthProvider } from "@/context/AuthProvider";
import { BrowserRouter, Routes, Route } from "react-router-dom";

const root = ReactDOM.createRoot(document.getElementById("root")!);
root.render(
  <React.StrictMode>
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AuthProvider>
        <Routes>
          <Route path="/*" element={<App />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>{" "}
  </React.StrictMode>,
);
