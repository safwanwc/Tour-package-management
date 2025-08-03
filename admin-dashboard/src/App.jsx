import React from "react";
import useAuthStore from "./store/useAuthStore";
import Login from "./screens/login";
import Dashboard from "./screens/Dashboard";
import Packages from "./screens/Packages";
import PackageSchedules from "./screens/PackageSchedules";
import Enquiries from "./screens/Enquiries";
import { Navigate, Route, Routes } from "react-router-dom";
import PrivateRoute from "./routes/private-route";
import Layout from "./includes/layout";
import Destinations from "./screens/Destinations";

const App = () => {
  const { is_verified } = useAuthStore();

  return (
    <Routes>
      {/* Login Route */}
      <Route path="/login" element={<Login />} />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="packages" element={<Packages />} />
        <Route path="package-schedules" element={<PackageSchedules />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="destinations" element={<Destinations />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={is_verified ? "/" : "/login"} replace />}
      />
    </Routes>
  );
};

export default App;
