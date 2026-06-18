import { useState, useEffect } from 'react';
import { getCurrentUserIdFromToken } from '../utils/helpers';

export const useAdmin = (token) => {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const currentUserId = getCurrentUserIdFromToken();
  const API_BASE = process.env.REACT_APP_API_URL;

  const fetchAdminData = async () => {
    try {
      const headers = { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'user-id': String(currentUserId || '') 
      };
      
      const [oRes, rRes, uRes] = await Promise.all([
        fetch(`${API_BASE}/api/orders`, { headers }),
        fetch(`${API_BASE}/api/restaurants`),
        fetch(`${API_BASE}/api/users`, { headers })
      ]);

      if (oRes.ok) setPendingOrders((await oRes.json()).filter(o => o.status !== 'delivered'));
      if (rRes.ok) setRestaurants(await rRes.json());
      if (uRes.ok) setUsers(await uRes.json());
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchAdminData(); }, [currentUserId]);

  const handleAction = async (url, method, body = null) => {
    const res = await fetch(`${API_BASE}${url}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'user-id': currentUserId, 'Authorization': `Bearer ${token}` },
      body: body ? JSON.stringify(body) : null
    });
    if (res.ok) fetchAdminData();
    return res.ok;
  };

  return { 
    pendingOrders, restaurants, users, fetchAdminData, handleAction 
  };
};