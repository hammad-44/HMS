import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { AdminDashboard } from "./pages/AdminDashboard";
import { DoctorDashboard } from "./pages/DoctorDashboard";
import { PatientDashboard } from "./pages/PatientDashboard";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { Unauthorized } from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Protected Routes with Layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              {/* Default redirect to role-based dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />

              {/* Generic dashboard redirect */}
              <Route
                path="dashboard"
                element={<Navigate to="/patient/dashboard" replace />}
              />

              {/* Admin Routes */}
              <Route
                path="admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/users"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/doctors"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/appointments"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/departments"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/reports"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />

              {/* Doctor Routes */}
              <Route
                path="doctor/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["doctor"]}>
                    <DoctorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/appointments"
                element={
                  <ProtectedRoute allowedRoles={["doctor"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/patients"
                element={
                  <ProtectedRoute allowedRoles={["doctor"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/records"
                element={
                  <ProtectedRoute allowedRoles={["doctor"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="doctor/schedule"
                element={
                  <ProtectedRoute allowedRoles={["doctor"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />

              {/* Patient Routes */}
              <Route
                path="patient/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["patient"]}>
                    <PatientDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patient/book-appointment"
                element={
                  <ProtectedRoute allowedRoles={["patient"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patient/appointments"
                element={
                  <ProtectedRoute allowedRoles={["patient"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patient/medical-history"
                element={
                  <ProtectedRoute allowedRoles={["patient"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patient/prescriptions"
                element={
                  <ProtectedRoute allowedRoles={["patient"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="patient/doctors"
                element={
                  <ProtectedRoute allowedRoles={["patient"]}>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />

              {/* Shared Routes */}
              <Route
                path="messages"
                element={
                  <ProtectedRoute>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="settings"
                element={
                  <ProtectedRoute>
                    <PlaceholderPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
