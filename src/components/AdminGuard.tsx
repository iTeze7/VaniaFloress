import { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from '@/hooks/useAdmin';
import { Loader2 } from 'lucide-react';

/**
 * AdminGuard Component
 * 
 * SECURITY NOTE: This component provides CLIENT-SIDE route protection for UX purposes only.
 * It prevents unauthorized users from seeing the admin UI, but does NOT provide actual security.
 * 
 * REAL SECURITY is enforced by Row Level Security (RLS) policies in the database.
 * Even if an attacker bypasses this guard, they cannot access or modify admin data
 * because RLS policies will block unauthorized operations at the database level.
 */
interface AdminGuardProps {
  children: ReactNode;
}
const AdminGuard = ({ children }: AdminGuardProps) => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const navigate = useNavigate();

  const isLoading = authLoading || adminLoading;

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      navigate('/');
    }
  }, [isLoading, isAuthenticated, isAdmin, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return <>{children}</>;
};

export default AdminGuard;
