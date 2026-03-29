import React, { useState, useEffect } from 'react';
import api from '../../api';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    // Resolves Admin role restrictions
    api.get('/users').then(res => {
      if(res.data.success) setUsers(res.data.data);
    }).catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h2>Admin Control Panel</h2>
      <p style={{color: 'var(--color-text-muted)'}}>Manage company settings, RBAC hierarchies, and global approvals.</p>

      <div style={{ marginTop: '24px' }}>
        <h3>Company Users</h3>
        <table style={{ width: '100%', marginTop: '16px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{padding: '8px'}}>Email</th>
              <th>Role</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="3" style={{padding: '16px'}}>Loading user boundaries...</td></tr>
            ) : users.map(u => (
              <tr key={u.id} style={{borderBottom: '1px solid #f1f5f9'}}>
                <td style={{padding: '8px'}}>{u.email}</td>
                <td><span className="status-pill status-draft">{u.role}</span></td>
                <td>{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
