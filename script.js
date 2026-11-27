
let array         = [];
let frames        = [];      
let frameIdx      = 0;
let animTimer     = null;
let timerInterval = null;
let isSorting     = false;
let isPaused      = false;
let currentAlgo   = 'bubble';
let stepMode      = false;

let cmp = 0, swp = 0, acc = 0, pass = 0;

const ALGO_META = {
  bubble:    { name:'BUBBLE SORT',    time:'O(n²)',      space:'O(1)',     stable:'YES' },
  selection: { name:'SELECTION SORT', time:'O(n²)',      space:'O(1)',     stable:'NO'  },
  insertion: { name:'INSERTION SORT', time:'O(n²)',      space:'O(1)',     stable:'YES' },
  quick:     { name:'QUICK SORT',     time:'O(n log n)', space:'O(log n)', stable:'NO'  },
  merge:     { name:'MERGE SORT',     time:'O(n log n)', space:'O(n)',     stable:'YES' },
};


const towerCont   = document.getElementById('tower-container');
const sortBtn     = document.getElementById('sort-btn');
const stopBtn     = document.getElementById('stop-btn');
const genBtn      = document.getElementById('gen-btn');
const stepBtn     = document.getElementById('step-btn');
const sizeSlider  = document.getElementById('size-slider');
const speedSlider = document.getElementById('speed-slider');
const sizeValEl   = document.getElementById('size-val');
const speedValEl  = document.getElementById('speed-val');
const progressBar = document.getElementById('progress-bar');
const logBox      = document.getElementById('log-box');


const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

function getDelay() {
  const s = parseInt(speedSlider.value);
  return [300, 180, 100, 55, 28, 14, 7, 3, 1, 0][s - 1];
}

function setStat(id, v) { document.getElementById(id).textContent = v; }

function setLog(html) {
  logBox.innerHTML = '❧ ' + html;
  logBox.classList.remove('flash');
  void logBox.offsetWidth;
  logBox.classList.add('flash');
}

function startClock() {
  const t0 = Date.now();
  timerInterval = setInterval(() => {
    setStat('s-time', ((Date.now() - t0) / 1000).toFixed(2) + 's');
  }, 50);
}

function stopClock() { clearInterval(timerInterval); }

function resetCounters() {
  cmp = swp = acc = pass = 0;
  ['s-compare','s-swap','s-access','s-pass'].forEach(id => setStat(id, '0'));
  setStat('s-time', '0.00s');
}


function renderTowers(arr, comparing=[], swapping=[], sorted=new Set(), pivots=[], actives=[]) {
  towerCont.innerHTML = '';
  const maxVal = Math.max(...arr, 1);
  const n      = arr.length;


  const capH = n > 50 ? 3 : n > 30 ? 4 : 6;

  arr.forEach((val, i) => {
    const pct = (val / maxVal) * 100;

    
    let state = 'default';
    if (sorted.has(i))        state = 'sorted';
    if (pivots.includes(i))   state = 'pivot';
    if (actives.includes(i))  state = 'active';
    if (comparing.includes(i)) state = 'compare';
    if (swapping.includes(i))  state = 'swap';

    const tower = document.createElement('div');
    tower.className = 'tower';

    const body = document.createElement('div');
    body.className = `tower-body state-${state}`;
    body.style.height = `${pct}%`;

    const cap = document.createElement('div');
    cap.className = `tower-cap state-${state}`;
    cap.style.height = capH + 'px';

   
    if (n <= 25) {
      const label = document.createElement('div');
      label.className = 'tower-val';
      label.textContent = val;
      body.appendChild(label);
    }

    body.appendChild(cap);
    tower.appendChild(body);
    towerCont.appendChild(tower);

    
    if (swapping.includes(i)) {
      setTimeout(() => body.classList.add('bounce'), 10);
    }
  });
}

function generateArray() {
  if (isSorting) stopSort();
  const n = parseInt(sizeSlider.value);
  array = Array.from({ length: n }, () => rand(3, 97));
  frames = []; frameIdx = 0;
  progressBar.style.width = '0%';
  resetCounters();
  setStat('s-status', 'READY');
  renderTowers(array);
  setLog(`New array of <span class="hi">${n}</span> towers generated. Press <span class="hi">Sort</span> to begin.`);
}


function playNextFrame() {
  if (frameIdx >= frames.length) { finishSort(); return; }

  const f = frames[frameIdx++];
  applyFrame(f);

  progressBar.style.width = `${(frameIdx / frames.length) * 100}%`;

  if (!stepMode) {
    animTimer = setTimeout(playNextFrame, getDelay());
  }
}

function applyFrame(f) {
  renderTowers(
    f.arr,
    f.comparing  || [],
    f.swapping   || [],
    f.sorted     || new Set(),
    f.pivot      || [],
    f.active     || []
  );

  if (f.cmp)  { cmp  += f.cmp;  setStat('s-compare', cmp); }
  if (f.swp)  { swp  += f.swp;  setStat('s-swap',    swp); }
  if (f.acc)  { acc  += f.acc;  setStat('s-access',  acc); }
  if (f.pass) { pass += 1;      setStat('s-pass',    pass); }
  if (f.log)  setLog(f.log);
}

function finishSort() {
  stopClock();
  isSorting = false;
  stepMode  = false;
  sortBtn.disabled = false;
  stepBtn.disabled = false;
  genBtn.disabled  = false;
  stopBtn.disabled = true;
  progressBar.style.width = '100%';
  setStat('s-status', 'DONE ✓');

  
  const sortedSet = new Set(array.map((_,i) => i));
  const sorted = [...array].sort((a,b) => a - b);
  renderTowers(sorted, [], [], sortedSet);
  setLog(`<span class="hi2">Sort complete!</span> ${cmp} comparisons · ${swp} swaps.`);
}

function stopSort() {
  clearTimeout(animTimer);
  stopClock();
  isSorting = false;
  stepMode  = false;
  sortBtn.disabled = false;
  stepBtn.disabled = false;
  genBtn.disabled  = false;
  stopBtn.disabled = true;
  setStat('s-status', 'STOPPED');
  setLog('<span class="hi3">Sort stopped.</span> Press New or Sort again.');
}


function startSort(step = false) {
  if (isSorting && !step) return;

 
  if (!isSorting) {
    isSorting = true;
    stepMode  = step;
    frameIdx  = 0;
    resetCounters();
    sortBtn.disabled = true;
    stepBtn.disabled = false;
    genBtn.disabled  = true;
    stopBtn.disabled = false;
    setStat('s-status', step ? 'STEPPING' : 'RUNNING');
    startClock();

    const builders = {
      bubble: buildBubble, selection: buildSelection,
      insertion: buildInsertion, quick: buildQuick, merge: buildMerge
    };
    frames = builders[currentAlgo]([...array]);
    setLog(`Starting <span class="hi">${ALGO_META[currentAlgo].name}</span> on <span class="hi">${array.length}</span> towers…`);
  }

  if (step) {
    stepMode = true;
    clearTimeout(animTimer);
    playNextFrame();
  } else {
    stepMode = false;
    playNextFrame();
  }
}


function buildBubble(a) {
  const F = [], n = a.length;
  const sorted = new Set();

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      F.push({ arr: [...a], comparing: [j, j+1], sorted: new Set(sorted), cmp: 1, acc: 2,
        log: `Pass ${i+1}: comparing tower <span class="hi">${j}</span> (h=${a[j]}) vs <span class="hi">${j+1}</span> (h=${a[j+1]})` });
      if (a[j] > a[j+1]) {
        [a[j], a[j+1]] = [a[j+1], a[j]];
        swapped = true;
        F.push({ arr: [...a], swapping: [j, j+1], sorted: new Set(sorted), swp: 1, acc: 2,
          log: `↕ Swapping towers <span class="hi">${j}</span> ↔ <span class="hi">${j+1}</span>` });
      }
    }
    sorted.add(n - 1 - i);
    F.push({ arr: [...a], sorted: new Set(sorted), pass: true,
      log: `Pass ${i+1} complete. Tower <span class="hi2">${n-1-i}</span> settled.` });
    if (!swapped) break;
  }
  sorted.add(0);
  F.push({ arr: [...a], sorted: new Set(sorted) });
  return F;
}


function buildSelection(a) {
  const F = [], n = a.length;
  const sorted = new Set();

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    F.push({ arr: [...a], active: [i], sorted: new Set(sorted), pass: true,
      log: `Pass ${i+1}: scanning for minimum from index <span class="hi">${i}</span>` });
    for (let j = i + 1; j < n; j++) {
      F.push({ arr: [...a], comparing: [minIdx, j], active: [i], sorted: new Set(sorted), cmp: 1, acc: 2,
        log: `Checking <span class="hi">${j}</span> (h=${a[j]}) vs current min <span class="hi">${minIdx}</span> (h=${a[minIdx]})` });
      if (a[j] < a[minIdx]) { minIdx = j; }
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      F.push({ arr: [...a], swapping: [i, minIdx], sorted: new Set(sorted), swp: 1, acc: 2,
        log: `↕ Placing minimum <span class="hi2">${a[i]}</span> at index <span class="hi">${i}</span>` });
    }
    sorted.add(i);
    F.push({ arr: [...a], sorted: new Set(sorted) });
  }
  sorted.add(n - 1);
  F.push({ arr: [...a], sorted: new Set(sorted) });
  return F;
}


function buildInsertion(a) {
  const F = [], n = a.length;

  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;
    const sortedSet = new Set([...Array(i).keys()]);
    F.push({ arr: [...a], active: [i], sorted: sortedSet, pass: true, acc: 1,
      log: `Inserting key <span class="hi">${key}</span> (tower ${i})` });

    while (j >= 0 && a[j] > key) {
      F.push({ arr: [...a], comparing: [j, j+1], sorted: new Set(), cmp: 1, acc: 2,
        log: `Shifting tower <span class="hi">${j}</span> (h=${a[j]}) → right` });
      a[j + 1] = a[j];
      F.push({ arr: [...a], swapping: [j, j+1], sorted: new Set(), swp: 1, acc: 1 });
      j--;
    }
    a[j + 1] = key;
    const newSorted = new Set([...Array(i+1).keys()]);
    F.push({ arr: [...a], sorted: newSorted, acc: 1,
      log: `Inserted <span class="hi2">${key}</span> at position <span class="hi">${j+1}</span>` });
  }
  return F;
}


function buildQuick(a) {
  const F = [];
  const sorted = new Set();

  function partition(lo, hi) {
    const piv = a[hi];
    F.push({ arr: [...a], pivot: [hi], sorted: new Set(sorted), acc: 1,
      log: `Pivot: tower <span class="hi">${hi}</span> (h=${piv}) · range [${lo}…${hi}]` });
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      F.push({ arr: [...a], comparing: [j, hi], pivot: [hi], sorted: new Set(sorted), cmp: 1, acc: 2,
        log: `Compare <span class="hi">${j}</span> (h=${a[j]}) ≤ pivot <span class="hi2">${piv}</span>?` });
      if (a[j] <= piv) {
        i++;
        if (i !== j) {
          [a[i], a[j]] = [a[j], a[i]];
          F.push({ arr: [...a], swapping: [i, j], pivot: [hi], sorted: new Set(sorted), swp: 1, acc: 2,
            log: `↕ Swap <span class="hi">${i}</span> ↔ <span class="hi">${j}</span>` });
        }
      }
    }
    [a[i+1], a[hi]] = [a[hi], a[i+1]];
    F.push({ arr: [...a], swapping: [i+1, hi], sorted: new Set(sorted), swp: 1, acc: 2,
      log: `Pivot <span class="hi2">${piv}</span> → final index <span class="hi">${i+1}</span>` });
    return i + 1;
  }

  function qs(lo, hi) {
    if (lo >= hi) {
      if (lo === hi) { sorted.add(lo); F.push({ arr: [...a], sorted: new Set(sorted) }); }
      return;
    }
    const p = partition(lo, hi);
    sorted.add(p);
    F.push({ arr: [...a], sorted: new Set(sorted), pass: true });
    qs(lo, p - 1);
    qs(p + 1, hi);
  }

  qs(0, a.length - 1);
  return F;
}

function buildMerge(a) {
  const F = [];
  const sorted = new Set();

  function merge(l, m, r) {
    const left  = a.slice(l, m + 1);
    const right = a.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;

    while (i < left.length && j < right.length) {
      F.push({ arr: [...a], comparing: [l+i, m+1+j], sorted: new Set(sorted), cmp: 1, acc: 2,
        log: `Merge [${l}…${r}]: comparing <span class="hi">${left[i]}</span> vs <span class="hi2">${right[j]}</span>` });
      a[k] = left[i] <= right[j] ? (i++, left[i-1]) : (j++, right[j-1]);
      F.push({ arr: [...a], swapping: [k], sorted: new Set(sorted), swp: 1, acc: 1 });
      k++;
    }
    while (i < left.length)  { a[k++] = left[i++];  F.push({ arr: [...a], active: [k-1], sorted: new Set(sorted), acc: 1 }); }
    while (j < right.length) { a[k++] = right[j++]; F.push({ arr: [...a], active: [k-1], sorted: new Set(sorted), acc: 1 }); }

    for (let x = l; x <= r; x++) sorted.add(x);
    F.push({ arr: [...a], sorted: new Set(sorted), pass: true,
      log: `Merged segment <span class="hi">[${l}…${r}]</span>` });
  }

  function ms(l, r) {
    if (l >= r) return;
    const m = Math.floor((l + r) / 2);
    ms(l, m); ms(m+1, r); merge(l, m, r);
  }

  ms(0, a.length - 1);
  return F;
}


document.querySelectorAll('.algo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    if (isSorting) return;
    document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentAlgo = btn.dataset.algo;
    const m = ALGO_META[currentAlgo];
    document.getElementById('algo-title').textContent = m.name;
    document.getElementById('complexity-info').innerHTML =
      `Time: <span>${m.time}</span> &nbsp;·&nbsp; Space: <span>${m.space}</span> &nbsp;·&nbsp; Stable: <span>${m.stable}</span>`;
    generateArray();
  });
});

sizeSlider.addEventListener('input', () => {
  sizeValEl.textContent = sizeSlider.value;
  if (!isSorting) generateArray();
});

speedSlider.addEventListener('input', () => {
  speedValEl.textContent = speedSlider.value;
});

sortBtn.addEventListener('click', () => startSort(false));
stepBtn.addEventListener('click', () => startSort(true));
stopBtn.addEventListener('click', stopSort);
genBtn.addEventListener('click', generateArray);


generateArray();