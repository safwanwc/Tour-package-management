import React from "react";
import { Navigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";

const PrivateRoute = ({ children }) => {
  const { is_verified } = useAuthStore();

  if (!is_verified) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;
