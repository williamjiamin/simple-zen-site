import { tools, buildPlan } from './plan.mjs';

const panel = document.querySelector('#builder');
const pause = panel.querySelector('#pause');
const printButton = panel.querySelector('#print');
const checks = tools.map(tool => {
  const label = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.value = tool;
  box.autocomplete = 'off';
  label.append(box, tool);
  panel.querySelector('#tools').append(label);
  return box;
});

function draw() {
  const choices = checks.filter(box => box.checked).map(box => box.value);
  const {list, intention, full} = buildPlan(choices, pause.value);
  for (const box of checks) box.disabled = full && !box.checked;
  panel.querySelector('#shortlist').textContent = list;
  panel.querySelector('#swap').hidden = !full;
  panel.querySelector('#intention').textContent = intention;
  printButton.disabled = choices.length === 0;
}

panel.addEventListener('change', draw);
panel.querySelector('#reset').addEventListener('click', () => {
  for (const box of checks) box.checked = false;
  pause.selectedIndex = 0;
  draw();
  checks[0].focus();
});
printButton.addEventListener('click', () => window.print());
draw();
panel.hidden = false;
