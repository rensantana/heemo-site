// A conta da landing: divide a conta que a pessoa digita. O relacionamento escolhe entre igual e pela renda, e amigos
// dividem igual, o padrão da casa deles (RN 1.5). Nada é enviado nem guardado.
import { startEqualSplit } from './equal-split.js';
import { startIncomeSplit } from './income-split.js';
import { numberField } from './number-field.js';
import { startPeopleStepper } from './people-stepper.js';
import { digitsToNumber } from './split-bill.js';
import { formatAmount, texts } from './texts.js';

const ANNOUNCE_DELAY_MS = 700;

const byId = (id) => document.getElementById(id);
const form = byId('bill');
const friendsCast = byId('friends-cast');

let isExample = true;
let announceTimer;

const relationshipSplits = {
  equal: startEqualSplit(byId('couple-cast'), () => texts.comentario_dois, render),
  income: startIncomeSplit(render),
};
const friendsSplit = startEqualSplit(friendsCast, (people) => texts.comentarios[people], render);
const amount = numberField(byId('amount'), {
  format: formatAmount,
  fromPastedCents: (cents) => cents,
  onEdit: () => {
    isExample = false;
    render();
  },
});

function render() {
  const { kind, split } = form.elements;
  const describe = kind.value === 'friends' ? friendsSplit : relationshipSplits[split.value];
  const sentences = describe(amount.read());

  // O leitor de tela ouve uma frase inteira quando a pessoa para de mexer, e não a cada tecla.
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => {
    byId('announcement').textContent = sentences.filter(Boolean).join(' ');
  }, ANNOUNCE_DELAY_MS);
}

startPeopleStepper({ fewer: byId('fewer'), more: byId('more'), count: byId('people'), cast: friendsCast }, render);
byId('kinds').addEventListener('change', () => {
  // Cada casa tem o seu exemplo, até a pessoa digitar a conta dela.
  if (isExample) amount.show(digitsToNumber(texts.exemplo[form.elements.kind.value]));
  render();
});
byId('splits').addEventListener('change', render);
form.addEventListener('submit', (event) => event.preventDefault());

render();
