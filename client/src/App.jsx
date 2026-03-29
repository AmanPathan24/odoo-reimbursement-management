import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import EmployeeDashboard from './pages/Employee/Dashboard';
import ManagerQueue from './pages/Manager/ApprovalQueue';
import AdminPanel from './pages/Admin/AdminPanel';
import './index.css';

// Context placeholder for rapid linking
export const AuthContext = React.createContext(null);

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || null);

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const Sidebar = () => (
    <div className="sidebar">
      <div className="sidebar-brand">ReimburseFlow</div>
      <div className="sidebar-nav">
        {user?.role === 'employee' && (
          <>
            <Link to="/employee" className="nav-link">Dashboard</Link>
            <Link to="/employee/new" className="nav-link">New Expense</Link>
          </>
        )}
        {user?.role === 'manager' && (
          <>
            <Link to="/manager" className="nav-link">Approval Queue</Link>
            <Link to="/manager/team" className="nav-link">Team Expenses</Link>
          </>
        )}
        {user?.role === 'admin' && (
          <>
            <Link to="/admin" className="nav-link">System Settings</Link>
            <Link to="/admin/rules" className="nav-link">Approval Rules</Link>
          </>
        )}
        <a href="#" className="nav-link" onClick={logout} style={{marginTop: 'auto'}}>Logout</a>
      </div>
    </div>
  );

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <BrowserRouter>
        {!user ? (
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        ) : (
          <div className="app-container">
            <Sidebar />
            <div className="main-content">
              <Routes>
                {/* Conditional Routing dynamically bound */}
                {user.role === 'employee' && <Route path="/employee" element={<EmployeeDashboard />} />}
                {user.role === 'manager' && <Route path="/manager" element={<ManagerQueue />} />}
                {user.role === 'admin' && <Route path="/admin" element={<AdminPanel />} />}
                
                <Route path="*" element={<Navigate to={`/${user.role}`} replace />} />
              </Routes>
            </div>
          </div>
        )}
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
