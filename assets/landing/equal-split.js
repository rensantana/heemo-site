// A conta dividida igual: quem da casa pagou e quanto cada pessoa deve.
import { splitBill } from './split-bill.js';
import { capitalize, fill, formatMoney, texts } from './texts.js';

const byId = (id) => document.getElementById(id);
const nameList = new Intl.ListFormat(texts.lang);

function describeDebt(totalCents, residents) {
  const { resultado, elenco } = texts;
  if (totalCents === 0) return { who: resultado.sem_valor, amount: '', to: '', leftover: '' };

  const { shareCents, payerCents, leftoverCents } = splitBill(totalCents, residents.length);
  const leftoverText = { 0: resultado.sem_sobra, 1: resultado.sobra_um }[leftoverCents] ?? resultado.sobra_varios;
  const leftover = fill(leftoverText, { parte: formatMoney(payerCents), sobra: leftoverCents });
  if (shareCents === 0) return { who: resultado.ninguem_deve, amount: '', to: '', leftover };

  const payer = elenco[residents.find((radio) => radio.checked).value];
  const debtors = residents.filter((radio) => !radio.checked).map((radio) => elenco[radio.value]);
  const [owes, to] = debtors.length === 1
    ? [resultado.um_deve, resultado.um_para]
    : [resultado.varios_devem, resultado.varios_para];
  return {
    who: capitalize(fill(owes, { quem: nameList.format(debtors) })),
    amount: formatMoney(shareCents),
    // Em espanhol, "a" e "el" se juntam: "al cojín".
    to: fill(to, { pagou: payer }).replace(/\ba el\b/, 'al'),
    leftover,
  };
}

/**
 * Liga o elenco de uma casa, onde se escolhe quem pagou, e devolve quem escreve o resultado de um total na página
 * e o retorna como frase. `remarkFor` dá o comentário para a quantidade de pessoas.
 */
export function startEqualSplit(cast, remarkFor, onChange) {
  cast.addEventListener('change', onChange);

  return (totalCents) => {
    const residents = [...cast.querySelectorAll('.person:not([hidden]) input')];
    const { who, amount, to, leftover } = describeDebt(totalCents, residents);
    const remark = remarkFor(residents.length);
    byId('debt-who').textContent = who;
    byId('debt-amount').textContent = amount;
    byId('debt-to').textContent = to;
    byId('leftover').textContent = leftover;
    byId('remark').textContent = remark;
    return [who, amount, to, leftover, remark];
  };
}
