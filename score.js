'use strict';

const limits = { target: [1, 1e9], goal: [0, 100], guess: [0, 2e9] };

function validate(field, value) {
  const [low, high] = limits[field];
  if (!Number.isInteger(value) || value < low || value > high) {
    throw new RangeError('Invalid ' + field);
  }
}

function parseField(field, raw) {
  const text = raw.trim();
  if (!text && field === 'guess') return null;
  if (!/^[0-9]+$/.test(text)) throw new RangeError('Use whole numbers');
  const value = Number(text);
  validate(field, value);
  return value;
}

function score(target, guess) {
  validate('target', target);
  validate('guess', guess);
  const penalty = Math.ceil((100 * Math.abs(guess - target)) / target);
  return Math.max(0, 100 - penalty);
}

function interval(target, goal) {
  validate('target', target);
  validate('goal', goal);
  if (goal === 0) return { low: 0, high: Infinity, radius: Infinity };
  const radius = Math.floor(((100 - goal) * target) / 100);
  return { low: target - radius, high: target + radius, radius };
}

function init() {
  const find = id => document.getElementById(id);
  const set = (id, value) => { find(id).textContent = value; };
  const fmt = n => n.toLocaleString('en-US');
  const cases = [
    [13, 15, 'Golden State scored 13 points in the fourth quarter of Game 7 of the 2016 NBA Finals.'],
    [580, 600, 'Patrick Mahomes attempted 580 passes in the 2018 regular season.'],
    [133, 120, 'Aaron Judge drew 133 walks in the 2024 regular season.']
  ];
  const buttons = Array.from(find('examples').querySelectorAll('button'));
  const names = { target: 'Correct answer', goal: 'Minimum points', guess: 'Your guess' };

  function update() {
    const values = {};
    const errors = [];
    for (const id of Object.keys(limits)) {
      const field = find(id);
      try {
        values[id] = parseField(id, field.value);
        field.removeAttribute('aria-invalid');
      } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        field.setAttribute('aria-invalid', 'true');
        errors.push(names[id] + ' must be a whole number from ' + limits[id].map(fmt).join(' to ') + '.');
      }
    }
    const { target, goal, guess } = values;
    const current = cases.findIndex(([answer, estimate]) => answer === target && estimate === guess);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    set('context', current >= 0 ? cases[current][2] : 'Custom exercise. Choose a case above to load its example values.');
    set('error', errors.join(' '));
    find('error').hidden = !errors.length;
    find('results').hidden = !!errors.length;
    if (errors.length) return;

    const { low, high, radius } = interval(target, goal);
    find('edges').hidden = goal === 0;
    if (goal === 0) {
      set('range', '0 and above');
      set('count', 'Every nonnegative integer qualifies.');
      set('radius', 'The score stops at zero, so there is no upper boundary.');
    } else {
      set('range', low === high ? fmt(low) : fmt(low) + ' to ' + fmt(high));
      set('count', radius ? fmt(2 * radius + 1) + ' choices, including both endpoints.' : 'Only an exact guess qualifies.');
      set('radius', 'Allow a penalty of up to ' + (100 - goal) + ' points. The largest whole-number gap is floor(' +
        fmt(target) + ' × ' + (100 - goal) + ' / 100) = ' + fmt(radius) + '.');
      set('last', fmt(high));
      set('lastPoints', score(target, high));
      set('next', fmt(high + 1));
      set('nextPoints', score(target, high + 1));
    }

    if (guess === null) {
      set('score', '—');
      set('outcome', 'Enter a guess to test it.');
      delete find('outcome').dataset.met;
      set('calculation', '');
      return;
    }
    const gap = Math.abs(target - guess);
    const points = score(target, guess);
    set('score', points + ' / 100');
    set('outcome', points >= goal ? 'Meets the minimum.' : (goal - points) + ' below the minimum.');
    find('outcome').dataset.met = String(points >= goal);
    set('calculation', 'Your gap is ' + fmt(gap) + '. The penalty is ceil(100 × ' + fmt(gap) + ' / ' +
      fmt(target) + ') = ' + fmt(Math.ceil(100 * gap / target)) + '. The final score is ' + points + '.');
  }

  buttons.forEach((button, i) => button.addEventListener('click', () => {
    const [target, guess] = cases[i];
    find('target').value = target;
    find('guess').value = guess;
    find('goal').value = 90;
    update();
  }));
  for (const id of Object.keys(limits)) find(id).addEventListener('input', update);
  update();
}

if (typeof module !== 'undefined') module.exports = { parseField, score, interval };
if (typeof document !== 'undefined') init();
