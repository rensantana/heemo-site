// O rodízio da landing: cada toque passa a louça para a próxima pessoa da cozinha.
import { texts } from './texts.js';

const { vezes } = texts;
const residents = Object.keys(vezes);
const tag = document.getElementById('turn-tag');
const remark = document.getElementById('turn-remark');

let current = 0;

document.getElementById('turn-done').addEventListener('click', () => {
  current = (current + 1) % residents.length;
  const resident = residents[current];
  tag.dataset.resident = resident;
  tag.textContent = vezes[resident].vez;
  remark.textContent = vezes[resident].fala;
});
