import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthRoutes } from './AuthRoutes';
import { BuyerRoutes } from './BuyerRoutes';
import { ShipperRoutes } from './ShipperRoutes';
import { ControlTowerRoutes } from './ControlTowerRoutes';
import { ConsigneeRoutes } from './ConsigneeRoutes';
import { CfsReceiverRoutes } from './CfsReceiverRoutes';
import { UserRoutes } from './UserRoutes';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ROLES } from '@/constants/roles';
import { AuthProvider } from '@/context/AuthContext';
import { UserProvider } from '@/context/UserContext';
import { ROUTES } from '@/constants/routes';
import { ShipDateProvider } from "@/context/ShipDateContext";
export default function AppRoutes() {
  return (
    <HashRouter>
      <AuthProvider>
        <UserProvider>
          <ShipDateProvider>
          <Routes>
            {/* Auth routes */}
            <Route path="/login" element={<Navigate to={ROUTES.LOGIN} replace />} />
            <Route path="/signup" element={<Navigate to={ROUTES.SIGNUP} replace />} />
            <Route path="/auth/*" element={<AuthRoutes />} />

            {/* Admin routes */}
            <Route 
              path="/super_admin/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
                  <UserRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Control Tower specific routes */}
            <Route 
              path="/control-tower" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.CONTROL_TOWER, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <Navigate to={ROUTES.CONTROL_TOWER.HOME} replace />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/control-tower/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.CONTROL_TOWER, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <ControlTowerRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Other protected routes */}
            <Route 
              path="/buyer/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.BUYER, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <BuyerRoutes />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/shipper/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.VENDOR, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <ShipperRoutes />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/consignee/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.CONSIGNEE, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <ConsigneeRoutes />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/cfs-receiver/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <CfsReceiverRoutes />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/users/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <UserRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Default route - redirect to auth */}
            <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
          </Routes>
          </ShipDateProvider>
        </UserProvider>
      </AuthProvider>
    </HashRouter>
  );
}
