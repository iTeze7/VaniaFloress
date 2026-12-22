// PIX BR Code (EMV): encode the exact order amount and CRC-16/CCITT-FALSE.
const field = (id: string, value: string) => `${id}${String(value.length).padStart(2, '0')}${value}`;
const plain = (value: string, max: number) => value.normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, max);

export function pixCrc(value: string) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(value)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = (crc & 0x8000) ? (crc << 1) ^ 0x1021 : crc << 1;
    crc &= 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildPixPayload(key: string, holder: string, amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Valor PIX inválido');
  const payload = field('00', '01') + field('26', field('00', 'BR.GOV.BCB.PIX') + field('01', key))
    + field('52', '0000') + field('53', '986') + field('54', amount.toFixed(2))
    + field('58', 'BR') + field('59', plain(holder, 25)) + field('60', 'GUARULHOS')
    + field('62', field('05', '***')) + '6304';
  return payload + pixCrc(payload);
}
