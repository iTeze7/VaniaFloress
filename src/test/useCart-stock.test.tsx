import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCart } from '@/hooks/useCart';

const mocked = vi.hoisted(() => ({ product: { id: 5, name: 'Rosas', price: 120, stock: 1, is_active: true }, error: null as unknown }));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: null, isAuthenticated: false }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({
  eq: () => ({ maybeSingle: async () => ({ data: mocked.product, error: mocked.error }) }),
  in: async () => ({ data: [mocked.product], error: mocked.error }),
}) }) } }));
const item = { id: 5, name: 'Rosas', price: 60, image: '' };
beforeEach(() => { localStorage.clear(); mocked.product = { id: 5, name: 'Rosas', price: 120, stock: 1, is_active: true }; mocked.error = null; });

describe('ações do carrinho respeitam estoque', () => {
  it('bloqueia dois cliques concorrentes para estoque de uma unidade', async () => {
    const { result } = renderHook(() => useCart());
    let added: boolean[] = [];
    await act(async () => { added = await Promise.all([result.current.addItem(item), result.current.addItem(item)]); });
    expect(added).toEqual([true, false]);
    expect(result.current.itemCount).toBe(1);
    expect(result.current.subtotal).toBe(120);
    expect(result.current.canAddItem(5)).toBe(false);
  });
  it('impede o aumento da quantidade além do estoque', async () => {
    const { result } = renderHook(() => useCart());
    await act(async () => { await result.current.addItem(item); });
    await act(async () => { await result.current.updateQuantity(5, 2); });
    expect(result.current.items[0].quantity).toBe(1);
  });
  it('impede contornar estoque adicionando outra variante', async () => {
    const { result } = renderHook(() => useCart());
    await act(async () => { await result.current.addItem({ ...item, variant: 'Rosa' }); });
    let added = true;
    await act(async () => { added = await result.current.addItem({ ...item, variant: 'Vermelho' }); });
    expect(added).toBe(false);
    expect(result.current.itemCount).toBe(1);
  });
  it('bloqueia produtos desativados e falhas de consulta', async () => {
    const { result } = renderHook(() => useCart());
    mocked.product.is_active = false;
    await act(async () => { expect(await result.current.addItem(item)).toBe(false); });
    mocked.product.is_active = true;
    mocked.error = { message: 'offline' };
    await act(async () => { expect(await result.current.addItem(item)).toBe(false); });
    expect(result.current.itemCount).toBe(0);
  });
  it('exige nova confirmação se o preço mudar antes de pagar', async () => {
    const { result } = renderHook(() => useCart());
    await act(async () => { await result.current.addItem(item); });
    mocked.product.price = 139;
    await act(async () => { expect(await result.current.validateCart()).toBe(false); });
    expect(result.current.subtotal).toBe(139);
    await act(async () => { expect(await result.current.validateCart()).toBe(true); });
  });
  it('corrige carrinho salvo e remove item desativado antes de pagar', async () => {
    localStorage.setItem('vaniaflores_cart', JSON.stringify([{ ...item, quantity: 5 }]));
    const { result } = renderHook(() => useCart());
    await waitFor(() => expect(result.current.itemCount).toBe(1));
    mocked.product.is_active = false;
    await act(async () => { expect(await result.current.validateCart()).toBe(false); });
    expect(result.current.itemCount).toBe(0);
  });
});
