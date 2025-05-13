import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <UserProvider>
          <Routes>
            <Route path="/auth/*" element={<AuthRoutes />} />
            
            {/* Protected Buyer Routes */}
            <Route 
              path="/buyer/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.BUYER, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <BuyerRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Protected Shipper Routes */}
            <Route 
              path="/shipper/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.VENDOR, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <ShipperRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Protected Control Tower Routes */}
            <Route 
              path="/control-tower/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.CONTROL_TOWER, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <ControlTowerRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Protected Consignee Routes */}
            <Route 
              path="/consignee/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.CONSIGNEE, ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <ConsigneeRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Protected CFS Receiver Routes */}
            <Route 
              path="/cfs-receiver/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <CfsReceiverRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Protected User Management Routes */}
            <Route 
              path="/users/*" 
              element={
                <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN, ROLES.TENANT_ADMIN]}>
                  <UserRoutes />
                </ProtectedRoute>
              } 
            />

            {/* Default route - redirect to auth */}
            <Route path="*" element={<AuthRoutes />} />
          </Routes>
        </UserProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
