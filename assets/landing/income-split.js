// A conta dividida pela renda do casal: quanto cada um paga e por que essa divisão pesa igual para os dois.
import { numberField } from './number-field.js';
import { splitByIncome } from './split-bill.js';
import { fill, formatMoney, formatRoundMoney, formatWhole, texts } from './texts.js';

const HUNDRED = 100;

const byId = (id) => document.getElementById(id);

/** "Cada um separa R$ 20 de cada R$ 100 que ganha." Fica de fora quando o número não ajuda a entender. */
function describeWeight(totalCents, incomes) {
  const { renda } = texts;
  const perHundred = totalCents / (incomes[0] + incomes[1]);
  const rounded = Math.round(perHundred);
  if (rounded < 1 || rounded > HUNDRED) return '';

  const isExact = splitByIncome(totalCents, incomes).every((cents, index) => cents === rounded * incomes[index]);
  const part = formatRoundMoney(rounded);
  return fill(renda.peso, {
    parte: isExact ? part : fill(renda.cerca, { valor: part }),
    cem: formatRoundMoney(HUNDRED),
  });
}

/** O que a divisão muda para o casal: o peso dela na renda de cada um e para quem o meio a meio pesaria mais. */
function describeFairness(totalCents, incomes, [first, second], [firstName, secondName]) {
  const { renda } = texts;
  if (Math.abs(first - second) <= 1) return { weight: renda.metade, comparison: '' };
  return {
    weight: describeWeight(totalCents, incomes),
    comparison: fill(renda.meio_a_meio, { menos: first < second ? firstName : secondName }),
  };
}

/** Liga os campos de renda e devolve quem escreve o resultado de um total na página e o retorna como frase. */
export function startIncomeSplit(onChange) {
  const couple = ['leo', 'mia'].map((resident) => ({
    name: texts.elenco[resident],
    panel: byId(`${resident}-panel`),
    share: byId(`${resident}-share`),
    pays: byId(`${resident}-pays`),
    income: numberField(byId(`${resident}-income`), {
      format: formatWhole,
      fromPastedCents: (cents) => Math.floor(cents / 100),
      onEdit: onChange,
    }),
  }));

  function describe(totalCents) {
    const { resultado, renda } = texts;
    const incomes = couple.map(({ income }) => income.read());
    if (totalCents === 0) return { missing: resultado.sem_valor };
    if (incomes.includes(0)) return { missing: renda.falta };
    const shares = splitByIncome(totalCents, incomes);
    return { shares, ...describeFairness(totalCents, incomes, shares, couple.map(({ name }) => name)) };
  }

  return (totalCents) => {
    const { missing = '', shares, weight = '', comparison = '' } = describe(totalCents);
    byId('income-missing').textContent = missing;
    byId('income-shares').hidden = !shares;
    byId('income-weight').textContent = weight;
    byId('income-comparison').textContent = comparison;
    couple.forEach(({ panel, share }, index) => {
      share.textContent = shares ? formatMoney(shares[index]) : '';
      panel.style.flexGrow = shares ? shares[index] / totalCents : '';
    });
    const payments = shares ? couple.map(({ pays, share }) => `${pays.textContent} ${share.textContent}.`) : [];
    return [missing, ...payments, weight, comparison];
  };
}
