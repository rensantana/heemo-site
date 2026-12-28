// O rodízio da landing: cada toque passa a louça para a próxima pessoa da cozinha.
import { texts } from './texts.js';

const mates = [...document.querySelectorAll('.mate')];
const remark = document.getElementById('turn-remark');

let current = 0;

document.getElementById('turn-done').addEventListener('click', () => {
  mates[current].classList.remove('on-turn');
  current = (current + 1) % mates.length;
  mates[current].classList.add('on-turn');
  remark.textContent = texts.vezes[mates[current].dataset.resident].fala;
});
