// Campo de número que se formata enquanto a pessoa digita. Só os algarismos contam (RN 5.19).
import { digitsToNumber, hasCents } from './split-bill.js';

const MAX_VALUE = 99_999_999;

/**
 * `format` escreve o valor no campo, e `fromPastedCents` converte um valor colado com os centavos ("150,00").
 * `onEdit` é chamada quando a pessoa muda o valor, e não quando a página troca o exemplo com `show`.
 */
export function numberField(input, { format, fromPastedCents, onEdit }) {
  let value = digitsToNumber(input.value);

  function show(next) {
    value = next;
    input.value = format(value);
  }

  function edit(next) {
    show(next <= MAX_VALUE ? next : value);
    input.setSelectionRange(input.value.length, input.value.length);
    onEdit();
  }

  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => edit(digitsToNumber(input.value)));
  input.addEventListener('paste', (event) => {
    const pasted = event.clipboardData.getData('text');
    if (!hasCents(pasted)) return;
    event.preventDefault();
    edit(fromPastedCents(digitsToNumber(pasted)));
  });

  return { read: () => value, show };
}
