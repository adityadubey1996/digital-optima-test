import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { axiosInstance } from '@/arc/api/axios';

interface User {
  id: string;
  email: string;
  role: string;
  name: string;
}

export const Users: React.FC = () => {
  const { tenantId } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!tenantId) {
        setError('No tenant ID available');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axiosInstance.get<User[]>(`/api/tenants/${tenantId}/users`);
        setUsers(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch users');
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [tenantId]);

  if (loading) {
    return <div>Loading users...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="users-container">
      <h1>Users</h1>
      <div className="users-list">
        {users.map(user => (
          <div key={user.id} className="user-card">
            <h3>{user.name}</h3>
            <p>Email: {user.email}</p>
            <p>Role: {user.role}</p>
          </div>
        ))}
      </div>
    </div>
  );
}; 