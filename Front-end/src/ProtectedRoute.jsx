import React from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = () => {
  const token = sessionStorage.getItem("session");
  if (!token) {
    return <Navigate to="/loginpage" replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;