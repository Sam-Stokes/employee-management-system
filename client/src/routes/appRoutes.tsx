import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "../pages/loginPage";
import { DashboardPage } from "../pages/dashboardPage";
import { EmployeeListPage } from "../pages/employeeListPage";
import { EmployeeProfilePage } from "../pages/employeeProfilePage";
import { LeaveRequestPage } from "../pages/leaveRequestPage";
import { LeaveManagementPage } from "../pages/leaveManagementPage";
import { ActivityPage } from "../pages/activityPage";
import { ProtectedRoute } from "./protectedRoute";

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/employees"
        element={
          <ProtectedRoute allowedRoles={["admin", "hr"]}>
            <EmployeeListPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/employees/:id"
        element={
          <ProtectedRoute>
            <EmployeeProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/leave/request"
        element={
          <ProtectedRoute allowedRoles={["employee"]}>
            <LeaveRequestPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/leave/manage"
        element={
          <ProtectedRoute allowedRoles={["admin", "hr"]}>
            <LeaveManagementPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/activity"
        element={
          <ProtectedRoute allowedRoles={["admin", "hr"]}>
            <ActivityPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
