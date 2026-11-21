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
  // ID do usuário cuja permissão já foi verificada. Enquanto for diferente do
  // usuário atual, a checagem ainda está pendente — isso evita que o AdminGuard
  // redirecione antes da consulta terminar (ex.: ao recarregar a página admin).
  const [checkedUserId, setCheckedUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setIsAdmin(false);
      setCheckedUserId(null);
      return;
    }

    let cancelled = false;

    const checkAdminRole = async () => {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error checking admin role:', error);
        }
        setIsAdmin(false);
      } else {
        setIsAdmin(!!data);
      }
      setCheckedUserId(user.id);
    };

    checkAdminRole();

    return () => {
      cancelled = true;
    };
  }, [user, isAuthenticated]);

  // Carregando enquanto há um usuário logado cuja permissão ainda não foi checada
  const isLoading = !!user && checkedUserId !== user.id;

  return { isAdmin, isLoading };
};
