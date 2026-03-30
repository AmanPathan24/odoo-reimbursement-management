import { useEffect, useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import ExpenseDetail from './pages/ExpenseDetail';
import Settings from './pages/Settings';
import './App.css';

// Simple Auth Context
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [userRole, setUserRole] = useState(localStorage.getItem('role') || '');

  // Global Axios Interceptor
  useEffect(() => {
    const reqInterceptor = axios.interceptors.request.use((config) => {
      const currentToken = localStorage.getItem('token');
      if (currentToken) {
        config.headers.Authorization = `Bearer ${currentToken}`;
      }
      return config;
    });

    const resInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          setToken('');
          setUserRole('');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(reqInterceptor);
      axios.interceptors.response.eject(resInterceptor);
    };
  }, []);

  const login = (jwtData, role) => {
    localStorage.setItem('token', jwtData);
    localStorage.setItem('role', role);
    setToken(jwtData);
    setUserRole(role);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken('');
    setUserRole('');
  };

  return (
    <AuthContext.Provider value={{ token, userRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function PrivateRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return (
    <>
      <Navigation />
      <main className="container mx-auto p-4 lg:p-8">
        {children}
      </main>
    </>
  );
}

function DummyLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (role) => {
    const tokens = {
      employee: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjJlOThiMDU5LTZkOWYtNGJkOC05ZDRlLWRjOTY5OTVhNWY3NCIsInJvbGUiOiJlbXBsb3llZSIsImNvbXBhbnlJZCI6IjJiZDgyMTUwLWVmMTEtNDc5Zi04Y2Y3LTMzZGFlZjFhY2YzZSIsImlhdCI6MTc3NDg1MTI4NX0.0Sro6x2aJ-G2aH0hsFg0shc3nxRobV3u3FCf26yohZU',
      manager: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjJlOThiMDU5LTZkOWYtNGJkOC05ZDRlLWRjOTY5OTVhNWY3NCIsInJvbGUiOiJtYW5hZ2VyIiwiY29tcGFueUlkIjoiMmJkODIxNTAtZWYxMS00NzlmLThjZjctMzNkYWVmMWFjZjNlIiwiaWF0IjoxNzc0ODUxMjg1fQ.767rfIk1UFvWszLxWxjm2kUG3vJh4KcI8vD24p757y4',
      admin: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjJlOThiMDU5LTZkOWYtNGJkOC05ZDRlLWRjOTY5OTVhNWY3NCIsInJvbGUiOiJhZG1pbiIsImNvbXBhbnlJZCI6IjJiZDgyMTUwLWVmMTEtNDc5Zi04Y2Y3LTMzZGFlZjFhY2YzZSIsImlhdCI6MTc3NDg1MTI4NX0.ujZk9C-dNbtmUOZ3YvItHCzPYlMjEbIGUbcGhMGxnqU'
    };
    login(tokens[role], role);
    navigate('/');
  };

  return (
    <div className="p-8 flex flex-col gap-4 max-w-sm mx-auto">
      <h1 className="text-2xl font-bold">Test Login</h1>
      <button className="bg-primary text-primary-foreground p-2 rounded" onClick={() => handleLogin('employee')}>Login as Employee</button>
      <button className="bg-primary text-primary-foreground p-2 rounded" onClick={() => handleLogin('manager')}>Login as Manager</button>
      <button className="bg-primary text-primary-foreground p-2 rounded" onClick={() => handleLogin('admin')}>Login as Admin</button>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<DummyLogin />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/expenses/new" element={<PrivateRoute><div className="p-8"><h1 className="text-2xl font-bold mb-4">New Expense</h1><p>Expense Submission (OCR) will be implemented in the Employee Workflows phase (coming up next).</p></div></PrivateRoute>} />
          <Route path="/expenses/:id" element={<PrivateRoute><ExpenseDetail /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
