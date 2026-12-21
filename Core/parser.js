export function parseQuickInput(rawText) {
  const text = rawText.trim();
  if (!text) return null;

  const amountMatch = text.match(/([+-]?\d+(?:[.,]\d{1,2})?)\s*(?:lei|ron|€|eur)?/i);
  const dateMatch = text.match(/\b(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})\b/);

  if (amountMatch && !dateMatch) {
    const amount = Number(amountMatch[1].replace(',', '.'));
    const type = amount < 0 || text.startsWith('-') ? 'expense' : 'income';
    return {
      kind: 'transaction',
      type,
      amount: Math.abs(amount),
      label: text.replace(amountMatch[0], '').trim() || (type === 'expense' ? 'Cheltuială' : 'Venit')
    };
  }

  if (dateMatch) {
    return {
      kind: 'expiration',
      title: text.replace(dateMatch[0], '').trim() || 'Document',
      value: dateMatch[1],
      expiresAt: dateMatch[1]
    };
  }

  return { kind: 'task', title: text };
}
