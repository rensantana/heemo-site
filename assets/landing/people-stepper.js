// Quantas pessoas moram na casa de amigos: os botões de menos e mais mostram e escondem gente do elenco.
const MIN_PEOPLE = 2;

/** Liga os botões ao elenco. `onChange` é chamada quando a casa muda de tamanho. */
export function startPeopleStepper({ fewer, more, count, cast }, onChange) {
  const panels = [...cast.querySelectorAll('.person')];
  const payers = panels.map((panel) => panel.querySelector('input'));
  let people = panels.filter((panel) => !panel.hidden).length;

  function show() {
    count.textContent = people;
    fewer.setAttribute('aria-disabled', people === MIN_PEOPLE);
    more.setAttribute('aria-disabled', people === panels.length);
  }

  function changePeople(step) {
    const next = people + step;
    if (next < MIN_PEOPLE || next > panels.length) return;
    people = next;
    panels.forEach((panel, index) => {
      panel.classList.toggle('is-arriving', panel.hidden && index < people);
      panel.hidden = index >= people;
    });
    // Quem pagou saiu da casa: a conta volta para a primeira pessoa.
    if (payers.findIndex((payer) => payer.checked) >= people) payers[0].checked = true;
    show();
    onChange();
  }

  fewer.addEventListener('click', () => changePeople(-1));
  more.addEventListener('click', () => changePeople(1));
  show();
}
