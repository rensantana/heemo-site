// Divisão de uma conta, em centavos inteiros. É a mesma conta do app (expense-split.ts, split-percent.ts e
// expense-shares.ts, em mobile/src/lib/), e o teste confere uma contra a outra. Não conhece a página.

/**
 * Cada pessoa paga `shareCents`, e o que sobra da divisão fica com quem pagou (RN 5.5).
 * `payerCents + shareCents * (people - 1)` é sempre igual a `totalCents`.
 */
export function splitBill(totalCents, people) {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0) throw new RangeError(`Valor inválido: ${totalCents}`);
  if (!Number.isSafeInteger(people) || people < 1) throw new RangeError(`Número de pessoas inválido: ${people}`);

  const leftoverCents = totalCents % people;
  const shareCents = (totalCents - leftoverCents) / people;
  return { shareCents, payerCents: shareCents + leftoverCents, leftoverCents };
}

/**
 * A parte de cada um dos dois, na proporção da renda: porcentagem inteira, de pelo menos 1% (RN 1.26),
 * e o centavo que sobra fica com a parte maior. As duas rendas precisam ser maiores que zero.
 */
export function splitByIncome(totalCents, [firstIncome, secondIncome]) {
  const exactPercent = (100 * firstIncome) / (firstIncome + secondIncome);
  const firstPercent = Math.min(Math.max(Math.round(exactPercent), 1), 99);
  const firstCents = Math.floor((totalCents * firstPercent) / 100);
  const secondCents = Math.floor((totalCents * (100 - firstPercent)) / 100);
  const leftoverCents = totalCents - firstCents - secondCents;
  return firstPercent >= 50 ? [firstCents + leftoverCents, secondCents] : [firstCents, secondCents + leftoverCents];
}

/** O número de um campo em que só os algarismos contam: em dinheiro, os dois últimos são os centavos (RN 5.19). */
export function digitsToNumber(text) {
  return Number(text.replace(/\D/g, ''));
}

/** Um valor colado com os centavos ("150,00") troca o que estava no campo; só dígitos valem como digitados (RN 5.19). */
export function hasCents(text) {
  return /\d[.,]\d{2}$/.test(text.trim());
}
