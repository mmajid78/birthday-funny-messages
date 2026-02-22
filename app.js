const MAX_CHARS = 50;

const STORAGE_KEYS = {
  input: 'unicode-style-input',
  theme: 'unicode-style-theme',
  favorites: 'unicode-style-favorites'
};

const textInput = document.getElementById('textInput');
const searchInput = document.getElementById('searchInput');
const counter = document.getElementById('counter');
const stylesGrid = document.getElementById('stylesGrid');
const copyAllBtn = document.getElementById('copyAllBtn');
const downloadBtn = document.getElementById('downloadBtn');
const statusMessage = document.getElementById('statusMessage');
const themeToggle = document.getElementById('themeToggle');
const cardTemplate = document.getElementById('styleCardTemplate');

const favorites = new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || '[]'));

function cp(start, offset) {
  return String.fromCodePoint(start + offset);
}

function mapByRanges(config) {
  const maps = [];
  for (const item of config) {
    const source = item.source;
    const start = item.start;
    for (let index = 0; index < source.length; index += 1) {
      maps.push([source[index], cp(start, index)]);
    }
  }
  return new Map(maps);
}

const BASIC_SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789'
};

const SMALL_CAPS_MAP = new Map([
  ['a', 'ᴀ'], ['b', 'ʙ'], ['c', 'ᴄ'], ['d', 'ᴅ'], ['e', 'ᴇ'], ['f', 'ꜰ'], ['g', 'ɢ'], ['h', 'ʜ'], ['i', 'ɪ'],
  ['j', 'ᴊ'], ['k', 'ᴋ'], ['l', 'ʟ'], ['m', 'ᴍ'], ['n', 'ɴ'], ['o', 'ᴏ'], ['p', 'ᴘ'], ['q', 'ǫ'], ['r', 'ʀ'],
  ['s', 'ꜱ'], ['t', 'ᴛ'], ['u', 'ᴜ'], ['v', 'ᴠ'], ['w', 'ᴡ'], ['x', 'x'], ['y', 'ʏ'], ['z', 'ᴢ']
]);

const SUPERSCRIPT_MAP = new Map([
  ['a', 'ᵃ'], ['b', 'ᵇ'], ['c', 'ᶜ'], ['d', 'ᵈ'], ['e', 'ᵉ'], ['f', 'ᶠ'], ['g', 'ᵍ'], ['h', 'ʰ'], ['i', 'ᶦ'], ['j', 'ʲ'],
  ['k', 'ᵏ'], ['l', 'ˡ'], ['m', 'ᵐ'], ['n', 'ⁿ'], ['o', 'ᵒ'], ['p', 'ᵖ'], ['q', '𐞥'], ['r', 'ʳ'], ['s', 'ˢ'], ['t', 'ᵗ'],
  ['u', 'ᵘ'], ['v', 'ᵛ'], ['w', 'ʷ'], ['x', 'ˣ'], ['y', 'ʸ'], ['z', 'ᶻ'],
  ['0', '⁰'], ['1', '¹'], ['2', '²'], ['3', '³'], ['4', '⁴'], ['5', '⁵'], ['6', '⁶'], ['7', '⁷'], ['8', '⁸'], ['9', '⁹']
]);

const SUBSCRIPT_MAP = new Map([
  ['a', 'ₐ'], ['e', 'ₑ'], ['h', 'ₕ'], ['i', 'ᵢ'], ['j', 'ⱼ'], ['k', 'ₖ'], ['l', 'ₗ'], ['m', 'ₘ'], ['n', 'ₙ'], ['o', 'ₒ'],
  ['p', 'ₚ'], ['r', 'ᵣ'], ['s', 'ₛ'], ['t', 'ₜ'], ['u', 'ᵤ'], ['v', 'ᵥ'], ['x', 'ₓ'], ['0', '₀'], ['1', '₁'], ['2', '₂'],
  ['3', '₃'], ['4', '₄'], ['5', '₅'], ['6', '₆'], ['7', '₇'], ['8', '₈'], ['9', '₉']
]);

const styles = [
  {
    name: 'Heavy',
    category: 'Bold',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d400 },
      { source: BASIC_SETS.lower, start: 0x1d41a },
      { source: BASIC_SETS.digits, start: 0x1d7ce }
    ])
  },
  {
    name: 'Lean',
    category: 'Italic',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d434 },
      { source: BASIC_SETS.lower, start: 0x1d44e }
    ])
  },
  {
    name: 'Lean Heavy',
    category: 'Italic',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d468 },
      { source: BASIC_SETS.lower, start: 0x1d482 }
    ])
  },
  {
    name: 'Fancy Script',
    category: 'Fancy script',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d49c },
      { source: BASIC_SETS.lower, start: 0x1d4b6 }
    ])
  },
  {
    name: 'Bold Script',
    category: 'Fancy script',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d4d0 },
      { source: BASIC_SETS.lower, start: 0x1d4ea }
    ])
  },
  {
    name: 'Fraktur',
    category: 'Decorative',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d504 },
      { source: BASIC_SETS.lower, start: 0x1d51e }
    ])
  },
  {
    name: 'Bold Fraktur',
    category: 'Decorative',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d56c },
      { source: BASIC_SETS.lower, start: 0x1d586 }
    ])
  },
  {
    name: 'Double Struck',
    category: 'Aesthetic',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d538 },
      { source: BASIC_SETS.lower, start: 0x1d552 },
      { source: BASIC_SETS.digits, start: 0x1d7d8 }
    ])
  },
  {
    name: 'Sans Serif',
    category: 'Modern',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d5a0 },
      { source: BASIC_SETS.lower, start: 0x1d5ba },
      { source: BASIC_SETS.digits, start: 0x1d7e2 }
    ])
  },
  {
    name: 'Sans Bold',
    category: 'Modern',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d5d4 },
      { source: BASIC_SETS.lower, start: 0x1d5ee },
      { source: BASIC_SETS.digits, start: 0x1d7ec }
    ])
  },
  {
    name: 'Sans Italic',
    category: 'Modern',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d608 },
      { source: BASIC_SETS.lower, start: 0x1d622 }
    ])
  },
  {
    name: 'Sans Bold Italic',
    category: 'Modern',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d63c },
      { source: BASIC_SETS.lower, start: 0x1d656 }
    ])
  },
  {
    name: 'Monospace Unicode',
    category: 'Coding',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1d670 },
      { source: BASIC_SETS.lower, start: 0x1d68a },
      { source: BASIC_SETS.digits, start: 0x1d7f6 }
    ])
  },
  {
    name: 'Fullwidth',
    category: 'Aesthetic',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0xff21 },
      { source: BASIC_SETS.lower, start: 0xff41 },
      { source: BASIC_SETS.digits, start: 0xff10 }
    ])
  },
  {
    name: 'Circled',
    category: 'Bubble text',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x24b6 },
      { source: BASIC_SETS.lower, start: 0x24d0 },
      { source: BASIC_SETS.digits, start: 0x2460 }
    ])
  },
  {
    name: 'Circled Filled',
    category: 'Bubble text',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1f150 },
      { source: BASIC_SETS.lower, start: 0x24d0 }
    ])
  },
  {
    name: 'Parenthesized',
    category: 'Decorative symbols',
    map: mapByRanges([
      { source: BASIC_SETS.lower, start: 0x249c },
      { source: BASIC_SETS.digits, start: 0x2474 }
    ])
  },
  {
    name: 'Squared',
    category: 'Square text',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1f130 }
    ])
  },
  {
    name: 'Negative Squared',
    category: 'Square text',
    map: mapByRanges([
      { source: BASIC_SETS.upper, start: 0x1f170 }
    ])
  },
  {
    name: 'Small Caps',
    category: 'Small caps',
    map: SMALL_CAPS_MAP
  },
  {
    name: 'Superscript',
    category: 'Decorative symbols',
    map: SUPERSCRIPT_MAP
  },
  {
    name: 'Subscript',
    category: 'Decorative symbols',
    map: SUBSCRIPT_MAP
  },
  { name: 'Wave Aesthetic', category: 'Aesthetic styles', wrapper: ['〜 ', ' 〜'] },
  { name: 'Sparkle Vibe', category: 'Aesthetic styles', wrapper: ['✧ ', ' ✧'] },
  { name: 'Hearts', category: 'Aesthetic styles', wrapper: ['♡ ', ' ♡'] },
  { name: 'Gaming Clan', category: 'Gaming / nickname', wrapper: ['『', '』'] },
  { name: 'Sniper Tag', category: 'Gaming / nickname', wrapper: ['◥', '◤'] },
  { name: 'Cyber Tag', category: 'Gaming / nickname', wrapper: ['⫷', '⫸'] },
  { name: 'Arrow Core', category: 'Decorative symbols', wrapper: ['➤ ', ' ◀'] },
  { name: 'Rune Mode', category: 'Decorative symbols', wrapper: ['᚛', '᚜'] },
  { name: 'Glitch Bars', category: 'Decorative symbols', wrapper: ['░▒▓ ', ' ▓▒░'] },
  { name: 'Bracket Pop', category: 'Nickname', wrapper: ['【', '】'] },
  { name: 'Starscape', category: 'Decorative symbols', wrapper: ['✦✦ ', ' ✦✦'] },
  { name: 'Crown Flex', category: 'Gaming / nickname', wrapper: ['♛ ', ' ♛'] },
  { name: 'Fireline', category: 'Gaming / nickname', wrapper: ['🔥 ', ' 🔥'] },
  { name: 'Skull Tag', category: 'Gaming / nickname', wrapper: ['☠ ', ' ☠'] },
  { name: 'Neon Dot', category: 'Aesthetic styles', wrapper: ['•°', '°•'] },
  { name: 'Cloud Soft', category: 'Aesthetic styles', wrapper: ['☁ ', ' ☁'] },
  { name: 'Diamond Ring', category: 'Decorative symbols', wrapper: ['♦ ', ' ♦'] },
  { name: 'Music Mood', category: 'Aesthetic styles', wrapper: ['♪ ', ' ♪'] }
];

function transformWithMap(input, map) {
  return [...input].map((char) => map.get(char) || map.get(char.toLowerCase()) || char).join('');
}

function transform(style, input) {
  if (style.map) {
    return transformWithMap(input, style.map);
  }
  if (style.wrapper) {
    return `${style.wrapper[0]}${input}${style.wrapper[1]}`;
  }
  return input;
}

function dedupeStyles(input) {
  const seen = new Set();
  const items = [];
  for (const style of styles) {
    const output = transform(style, input);
    const key = `${style.name}|${output}`;
    if (seen.has(output) || seen.has(key)) {
      continue;
    }
    seen.add(output);
    items.push({ ...style, output });
  }
  return items;
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...favorites]));
}

function updateCounter() {
  counter.textContent = `${textInput.value.length} / ${MAX_CHARS}`;
}

function copyText(value, successMessage = 'Copied!') {
  navigator.clipboard.writeText(value)
    .then(() => {
      statusMessage.textContent = successMessage;
    })
    .catch(() => {
      statusMessage.textContent = 'Clipboard blocked in this browser.';
    });
}

function downloadStyles(content) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'unicode-styles.txt';
  link.click();
  URL.revokeObjectURL(url);
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const inputValue = textInput.value.trim();
  const allStyled = dedupeStyles(inputValue || 'Preview');

  const filtered = allStyled.filter((item) => {
    if (!query) return true;
    return `${item.name} ${item.category}`.toLowerCase().includes(query);
  }).sort((a, b) => {
    const aFav = favorites.has(a.name) ? -1 : 1;
    const bFav = favorites.has(b.name) ? -1 : 1;
    return aFav - bFav;
  });

  stylesGrid.innerHTML = '';
  const fragment = document.createDocumentFragment();

  for (const item of filtered) {
    const node = cardTemplate.content.cloneNode(true);
    const card = node.querySelector('.style-card');
    const nameNode = node.querySelector('.style-name');
    const textNode = node.querySelector('.styled-text');
    const copyButton = node.querySelector('.copy-btn');
    const starButton = node.querySelector('.star-btn');

    nameNode.textContent = item.name;
    textNode.textContent = item.output;
    textNode.setAttribute('title', item.category);

    if (favorites.has(item.name)) {
      starButton.classList.add('favorited');
      starButton.textContent = '★';
    }

    copyButton.addEventListener('click', () => copyText(item.output, `${item.name} copied.`));
    starButton.addEventListener('click', () => {
      if (favorites.has(item.name)) {
        favorites.delete(item.name);
      } else {
        favorites.add(item.name);
      }
      saveFavorites();
      render();
    });

    card.style.animationDelay = `${Math.min(filtered.indexOf(item) * 12, 160)}ms`;
    fragment.append(card);
  }

  stylesGrid.append(fragment);
  statusMessage.textContent = `${filtered.length} styles generated.`;
}

function applyTheme(savedTheme) {
  const preferredDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme || (preferredDark ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

textInput.addEventListener('input', () => {
  if (textInput.value.length > MAX_CHARS) {
    textInput.value = textInput.value.slice(0, MAX_CHARS);
  }
  localStorage.setItem(STORAGE_KEYS.input, textInput.value);
  updateCounter();
  render();
});

searchInput.addEventListener('input', render);

copyAllBtn.addEventListener('click', () => {
  const content = dedupeStyles(textInput.value.trim() || 'Preview')
    .map((entry) => `${entry.name}: ${entry.output}`)
    .join('\n');
  copyText(content, 'All styles copied.');
});

downloadBtn.addEventListener('click', () => {
  const content = dedupeStyles(textInput.value.trim() || 'Preview')
    .map((entry) => `${entry.name}: ${entry.output}`)
    .join('\n');
  downloadStyles(content);
  statusMessage.textContent = 'Downloaded unicode-styles.txt';
});

themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
  localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
});

function init() {
  const savedInput = localStorage.getItem(STORAGE_KEYS.input);
  if (savedInput) {
    textInput.value = savedInput.slice(0, MAX_CHARS);
  }
  updateCounter();
  applyTheme(localStorage.getItem(STORAGE_KEYS.theme));
  render();
}

init();
