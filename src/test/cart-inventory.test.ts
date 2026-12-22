import { describe, expect, it } from 'vitest';
import { cartQuantity, reconcileCart, cartSubtotal, money } from '@/lib/cartInventory';
import { buildPixPayload, pixCrc } from '@/lib/pix';
const item = { id: 5, name: 'Rosas', price: 60, image: '', quantity: 3 };
const product = { id: 5, name: 'Rosas', price: 120, stock: 1, is_active: true };

describe('estoque e preço do carrinho', () => {
  it('limita um carrinho antigo ao único item disponível e atualiza o preço', () => {
    expect(reconcileCart([item], [product])).toEqual([{ ...item, price: 120, quantity: 1 }]);
  });
  it('soma as variantes ao aplicar o limite de estoque', () => {
    const result = reconcileCart([{ ...item, quantity: 1, variant: 'Rosa' },
      { ...item, quantity: 1, variant: 'Vermelho' }], [product]);
    expect(cartQuantity(result, 5)).toBe(1);
    expect(result[0].variant).toBe('Rosa');
  });
  it('remove produtos desativados mesmo com saldo no estoque', () => {
    expect(reconcileCart([item], [{ ...product, is_active: false }])).toEqual([]);
  });
  it('não recupera produtos ausentes ou esgotados', () => {
    expect(reconcileCart([item], [])).toEqual([]);
    expect(reconcileCart([item], [{ ...product, stock: 0 }])).toEqual([]);
  });
});

describe('valor do PIX igual ao pedido', () => {
  it('inclui produtos, entrega e adicionais no valor, em centavos', () => {
    const total = money(cartSubtotal([{ ...item, price: 120, quantity: 1 }]) + 14 + 9);
    expect(total).toBe(143);
    const payload = buildPixPayload('chave-de-teste', 'Vania Flores', total);
    expect(payload).toContain('5406143.00');
    expect(payload).toContain('BR.GOV.BCB.PIX');
    expect(payload.slice(-4)).toBe(pixCrc(payload.slice(0, -4)));
  });
  it('não adiciona frete na retirada e não perde centavos', () => {
    expect(money(cartSubtotal([{ ...item, price: 49.90, quantity: 3 }]) + 9)).toBe(158.70);
    expect(buildPixPayload('chave', 'Vania', 158.70)).toContain('5406158.70');
  });
  it('confere CRC com o vetor conhecido e rejeita valor inválido', () => {
    expect(pixCrc('123456789')).toBe('29B1');
    expect(() => buildPixPayload('chave', 'Vania', 0)).toThrow();
  });
});
