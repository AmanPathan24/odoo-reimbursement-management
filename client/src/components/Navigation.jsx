import { NavLink } from 'react-router-dom';
import { useAuth } from '../App';
import { Button } from './ui/button';

export default function Navigation() {
  const { userRole, logout } = useAuth();
  const isAdmin = userRole === 'admin';

  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-xl tracking-tight">ReimburseFlow</span>
          <div className="flex gap-4">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `text-[16px] transition-colors hover:text-foreground/80 ${
                  isActive ? "text-foreground font-semibold" : "text-foreground/60"
                }`
              }
            >
              Dashboard
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  `text-[16px] transition-colors hover:text-foreground/80 ${
                    isActive ? "text-foreground font-semibold" : "text-foreground/60"
                  }`
                }
              >
                Settings
              </NavLink>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground capitalize">
            {userRole}
          </span>
          <Button variant="outline" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}
