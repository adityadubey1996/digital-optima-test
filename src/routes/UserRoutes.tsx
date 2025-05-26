import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import UsersScreenDesktop from '../screens/users/desktop/Users'

export function UserRoutes() {
  const isMobile = window.innerWidth <= 768;
  // Placeholder route - replace with actual screens
  return (
    <Routes>
      <Route index element={<Navigate to="home" replace />} />
      <Route path="home" element={isMobile ? <UsersScreenDesktop /> : <UsersScreenDesktop />} />
    </Routes>
  );
}
