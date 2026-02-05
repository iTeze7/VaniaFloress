import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

/**
 * useAdmin Hook
 * 
 * SECURITY NOTE: This hook provides CLIENT-SIDE admin checks for UX purposes only
 * (e.g., showing/hiding admin menu, route guards).
 * 
 * REAL SECURITY is enforced by Row Level Security (RLS) policies in the database:
 * - Products: has_role(auth.uid(), 'admin') for INSERT/UPDATE/DELETE
 * - Orders: has_role(auth.uid(), 'admin') for UPDATE and viewing all orders
 * - User roles: Users can only view their own roles
 * 
 * Never rely on this hook for actual authorization - RLS policies are the source of truth.
 */
export const useAdmin = () => {
  const { user, isAuthenticated } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const checkAdminRole = async () => {
      if (!user) {
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error checking admin role:', error);
        }
        setIsAdmin(false);
      } else {
        setIsAdmin(!!data);
      }
      
      setIsLoading(false);
    };

    if (isAuthenticated) {
      checkAdminRole();
    } else {
      setIsAdmin(false);
      setIsLoading(false);
    }
  }, [user, isAuthenticated]);

  return { isAdmin, isLoading };
};
