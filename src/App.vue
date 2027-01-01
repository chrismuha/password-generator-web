<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import WindowChrome from './components/WindowChrome.vue';
import PasswordPanel from './components/PasswordPanel.vue';
import OptionsCard from './components/OptionsCard.vue';
import HistoryCard from './components/HistoryCard.vue';
import UserGuideDialog from './components/UserGuideDialog.vue';
import ReleaseNotesDialog from './components/ReleaseNotesDialog.vue';
import wordlist from './assets/eff-large-wordlist.txt?raw';
const userGuideSections = [
  {
    "title": "Generate and copy",
    "lines": [
      "Select the Password card to reveal its settings. Adjust Groups and Characters Per Group to change the random-character count, then select the red Generate Password button. Separators add characters between groups. Lowercase letters are always available.",
      "Uppercase, numbers, special characters, and exclusion of ambiguous characters are optional. Copy to Clipboard is available after you generate a password; check the status if browser clipboard permission is denied.",
      "Select Reset beside User Guide to restore the default options, clear the displayed result, and deselect Password or Passphrase. Recent history stays available for this session, and Keep history after refresh returns to off."
    ]
  },
  {
    "title": "Generate a passphrase",
    "lines": [
      "Select the Passphrase card, then select the red Generate Passphrase button when you’re ready. The default is six words separated by hyphens.",
      "In passphrase mode, use Word count and Word separator in Options to adjust the phrase. Entropy is based on the number of randomly chosen words and the size of the word list.",
      "Use Copy to Clipboard or open Password History to copy a saved phrase. Choose Password to return to character passwords."
    ]
  },
  {
    "title": "Symbols and separators",
    "lines": [
      "Open Special Characters in Options to include or exclude individual symbols, Select All, or Select None. Turning special characters off excludes that pool. Separator choices are Dot, hyphen, Space, and None; None is the default.",
      "After the first generation, changing options regenerates the displayed result. Charset shows the available character count; entropy and its labels are estimates from length and charset, not a guarantee about an account or service."
    ]
  },
  {
    "title": "History and local persistence",
    "lines": [
      "History keeps at most ten entries. By default only copied passwords enter history; change the history-on-copy option to record generated passwords instead. Click a history entry to copy it again. Clear removes the displayed history.",
      "History is temporary unless you enable persistence in Options; persisted entries are stored in local browser/app-profile storage, not an encrypted password vault. Turning persistence off removes its stored copy. Keep passwords you need in your password manager."
    ]
  },
  {
    "title": "Feedback, keyboard, and editions",
    "lines": [
      "Copy feedback can be enabled and its duration adjusted from 1 to 30 seconds. Tab and Shift+Tab move between controls and wrap at the ends; Escape removes the current input focus. Desktop and web use the same generator.",
      "In the desktop layout, focus the generated result with Tab and use Ctrl+A (Windows) or Command+A (macOS) to select the entire result. Long results wrap inside the field. Use the alignment buttons to left-align or center the text.",
      "The browser edition depends on browser clipboard permissions and stores any persisted history for that website and browser profile. Desktop storage belongs to its app profile. They do not synchronize history across devices."
    ]
  }
];

const PASSPHRASE_WORDS = wordlist.trim().split(/\s+/);
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const AVAILABLE_SYMBOLS = ['&', '\'', '*', '@', '"', '^', '>', '}', ')', ']', ':', '$', '=', '!', '-', '<', '{', '(', '[', '%', '+', '#', '?', ';', '/', '~'];
const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);
const HISTORY_STORAGE_KEY = 'password-generator-history';
const HISTORY_PERSISTENCE_KEY = 'password-generator-persist-history';

function shouldPersistHistory() {
  return window.localStorage.getItem(HISTORY_PERSISTENCE_KEY) === 'true';
}

function loadPersistedHistory() {
  if (!shouldPersistHistory()) return [];

  try {
    const storedHistory = JSON.parse(window.localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
    if (!Array.isArray(storedHistory)) return [];

    return storedHistory.filter((entry) => (
      entry
      && typeof entry.value === 'string'
      && typeof entry.length === 'number'
      && typeof entry.createdAt === 'string'
    )).slice(0, 10);
  } catch {
    return [];
  }
}

const DEFAULT_OPTIONS = {
  groups: 4,
  wordCount: 6,
  wordSeparator: '-',
  charsPerGroup: 4,
  includeUppercase: true,
  includeNumbers: true,
  includeSymbols: true,
  excludeAmbiguous: true,
  historyOnCopyOnly: true,
  persistHistory: false,
  copyFeedbackEnabled: true,
  copyFeedbackSeconds: 5,
  noSeparators: true,
  separator: '',
  enabledSymbols: AVAILABLE_SYMBOLS
};

const state = ref({ ...DEFAULT_OPTIONS, persistHistory: shouldPersistHistory() });

const password = ref('');
const selectedType = ref(null);
const isPassphrase = computed(() => selectedType.value === 'passphrase');
const status = ref('Ready');
const copied = ref(false);
let copyFeedbackTimer;
const history = ref(loadPersistedHistory());
const historyOpen = ref(false);
const entropyInfoOpen = ref(false);
const charsetInfoOpen = ref(false);
const symbolSettingsOpen = ref(false);
const releaseNotesDialog = ref(null);
const isDesktopApp = Boolean(window.passwordGeneratorApi);
/* suite-keyboard-navigation:start */
function suiteKeyboardFocusable(element) {
  if (!(element instanceof HTMLElement) || element.tabIndex < 0 || element.matches(':disabled') || element.getAttribute('aria-disabled') === 'true') return false;
  if (element.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
  const style = window.getComputedStyle(element);
  return style.display !== 'none' && style.visibility !== 'hidden' && element.getClientRects().length > 0;
}

function suiteKeyboardFocusScope() {
  const dialogs = Array.from(document.querySelectorAll('dialog:modal, [role="dialog"][aria-modal="true"]'));
  return dialogs.reverse().find(dialog => {
    if (dialog.closest('[hidden], [inert], [aria-hidden="true"]')) return false;
    const style = window.getComputedStyle(dialog);
    return style.display !== 'none' && style.visibility !== 'hidden' && dialog.getClientRects().length > 0;
  }) || document;
}
function suiteKeyboardCanRestore(element) {
  return Boolean(element?.isConnected && suiteKeyboardFocusable(element) && suiteKeyboardFocusScope().contains(element));
}
/* suite-keyboard-navigation:end */
const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

function getFocusableElements() {
  return Array.from(suiteKeyboardFocusScope().querySelectorAll(FOCUSABLE_SELECTOR)).filter(suiteKeyboardFocusable).filter((element) => {
    if (!(element instanceof HTMLElement)) return false;
    if (element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
    const style = window.getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden';
  });
}

function handleTabAndEscapeFocus(event) {
  if (event.defaultPrevented || document.querySelector('dialog[open]')) return;

  if (event.key === 'Escape') {
    const active = document.activeElement;
    if (active && active !== document.body && active !== document.documentElement && typeof active.blur === 'function') {
      active.blur();
    }
    return;
  }

  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;

  const focusable = getFocusableElements();
  const currentIndex = focusable.indexOf(document.activeElement);
  if (currentIndex === -1 || focusable.length < 2) return;

  const target = event.shiftKey && currentIndex === 0
    ? focusable[focusable.length - 1]
    : !event.shiftKey && currentIndex === focusable.length - 1
      ? focusable[0]
      : null;

  if (!target) return;
  event.preventDefault();
  target.focus();
}

function secureRandomInt(maxExclusive) {
  const values = new Uint32Array(1);
  const maxUint = 0x100000000;
  const limit = maxUint - (maxUint % maxExclusive);
  let value = 0;

  do {
    crypto.getRandomValues(values);
    value = values[0];
  } while (value >= limit);

  return value % maxExclusive;
}

const symbolCharacters = computed(() => state.value.enabledSymbols.join(''));

const activePools = computed(() => {
  const pools = [LOWERCASE];

  if (state.value.includeUppercase) pools.push(UPPERCASE);
  if (state.value.includeNumbers) pools.push(NUMBERS);
  if (state.value.includeSymbols && symbolCharacters.value) pools.push(symbolCharacters.value);

  if (!state.value.excludeAmbiguous) return pools;

  return pools.map((pool) => Array.from(pool).filter((character) => !AMBIGUOUS.has(character)).join('')).filter(Boolean);
});

const combinedCharset = computed(() => activePools.value.join(''));

const totalCharacters = computed(() => state.value.groups * state.value.charsPerGroup);
const entropyBits = computed(() => {
  if (isPassphrase.value) return state.value.wordCount * Math.log2(PASSPHRASE_WORDS.length);
  return totalCharacters.value * Math.log2(combinedCharset.value.length);
});
const entropyWholeBits = computed(() => Math.round(entropyBits.value));
const securityLabel = computed(() => {
  if (entropyWholeBits.value < 40) return 'not secure';
  if (entropyWholeBits.value < 60) return 'somewhat secure';
  if (entropyWholeBits.value < 100) return 'secure';
  return 'very secure';
});

function shuffle(items) {
  const clone = items.slice();

  for (let index = clone.length - 1; index > 0; index -= 1) {
    const swapIndex = secureRandomInt(index + 1);
    [clone[index], clone[swapIndex]] = [clone[swapIndex], clone[index]];
  }

  return clone;
}

function choose(pool) {
  return pool[secureRandomInt(pool.length)];
}

function addHistoryEntry(value) {
  if (!value) return;

  const newestEntry = history.value[0];
  if (newestEntry?.value === value) return;

  history.value.unshift({
    value,
    length: value.length,
    createdAt: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  });

  history.value = history.value.slice(0, 10);
}

function generateCharacterPassword() {
  const characters = [];

  for (const pool of activePools.value) {
    if (characters.length < totalCharacters.value) {
      characters.push(choose(pool));
    }
  }

  while (characters.length < totalCharacters.value) {
    characters.push(choose(combinedCharset.value));
  }

  const groups = [];
  const shuffled = shuffle(characters);

  for (let index = 0; index < shuffled.length; index += state.value.charsPerGroup) {
    groups.push(shuffled.slice(index, index + state.value.charsPerGroup).join(''));
  }

  return state.value.noSeparators ? groups.join('') : groups.join(state.value.separator);
}

function generatePassphrase() {
  const words = Array.from({ length: state.value.wordCount }, () => choose(PASSPHRASE_WORDS));
  return words.join(state.value.wordSeparator);
}

function selectType(type) {
  selectedType.value = type;
  password.value = '';
  clearCopyFeedback();
}

function resetGenerator() {
  selectType(null);
  state.value = { ...DEFAULT_OPTIONS };
  entropyInfoOpen.value = false;
  charsetInfoOpen.value = false;
  symbolSettingsOpen.value = false;
  status.value = 'Ready';
}

function generate(recordHistory = true) {
  if (!selectedType.value) return;

  password.value = isPassphrase.value ? generatePassphrase() : generateCharacterPassword();
  clearCopyFeedback();
  status.value = isPassphrase.value ? 'Generated passphrase' : 'Generated password';

  if (recordHistory && !state.value.historyOnCopyOnly) {
    addHistoryEntry(password.value);
  }
}

async function copyPassword() {
  const value = password.value;
  if (!value) {
    status.value = 'Nothing to copy';
    return;
  }

  await navigator.clipboard.writeText(value);
  if (value === password.value) showCopyFeedback();
  if (state.value.historyOnCopyOnly) {
    addHistoryEntry(value);
    status.value = 'Copied to clipboard and saved to history';
    return;
  }

  status.value = 'Copied to clipboard';
}

async function copyHistoryValue(value) {
  await navigator.clipboard.writeText(value);
  showCopyFeedback();
  status.value = 'Copied history item to clipboard';
}

function clearCopyFeedback() {
  window.clearTimeout(copyFeedbackTimer);
  copied.value = false;
}

function showCopyFeedback() {
  clearCopyFeedback();
  if (!state.value.copyFeedbackEnabled) return;

  copied.value = true;
  copyFeedbackTimer = window.setTimeout(() => {
    copied.value = false;
  }, state.value.copyFeedbackSeconds * 1000);
}

function clearHistory() {
  history.value = [];
  status.value = 'Password history cleared';
}

function updateGroups(nextValue) {
  state.value.groups = Math.max(1, Math.min(12, nextValue));
}

function updateWordCount(nextValue) {
  state.value.wordCount = Math.max(4, Math.min(12, nextValue));
}

function updateCharsPerGroup(nextValue) {
  state.value.charsPerGroup = Math.max(1, Math.min(32, nextValue));
}

function updateCopyFeedbackSeconds(nextValue) {
  state.value.copyFeedbackSeconds = Math.max(1, Math.min(30, nextValue));
}

watch(() => state.value.copyFeedbackEnabled, (isEnabled) => {
  if (!isEnabled) clearCopyFeedback();
});

watch(() => state.value.persistHistory, (isEnabled) => {
  window.localStorage.setItem(HISTORY_PERSISTENCE_KEY, String(isEnabled));

  if (isEnabled) {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.value));
  } else {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  }
});

watch(history, (entries) => {
  if (state.value.persistHistory) {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
  }
}, { deep: true });

watch(() => state.value.noSeparators, (isDisabled) => {
  if (isDisabled && selectedType.value) {
    status.value = 'Separators disabled';
  }
});

watch(() => state.value.enabledSymbols, (symbols) => {
  const dedupedSymbols = AVAILABLE_SYMBOLS.filter((symbol) => symbols.includes(symbol));

  if (dedupedSymbols.length !== symbols.length || dedupedSymbols.some((symbol, index) => symbol !== symbols[index])) {
    state.value.enabledSymbols = dedupedSymbols;
  }
}, { deep: true });

watch(state, () => {
  if (password.value) generate(false);
}, { deep: true });

onMounted(() => {
  window.addEventListener('keydown', handleTabAndEscapeFocus);
});

onBeforeUnmount(() => {
  window.clearTimeout(copyFeedbackTimer);
  window.removeEventListener('keydown', handleTabAndEscapeFocus);
});
</script>

<template>
  <div class="app-shell">
    <WindowChrome title="Password Generator" />

    <main class="app-frame">
      <PasswordPanel
        :password="password"
        :selected-type="selectedType"
        :history-count="history.length"
        :word-count="isPassphrase ? state.wordCount : 0"
        :security-label="securityLabel"
        :copied="Boolean(password) && copied"
        @select-type="selectType"
        @reset="resetGenerator"
        @generate="generate()"
        @copy="copyPassword"
        @toggle-history="historyOpen = !historyOpen"
        @toggle-about="releaseNotesDialog.open()"
      >
        <UserGuideDialog title="Password Generator" :sections="userGuideSections" />
      </PasswordPanel>

      <OptionsCard
        v-if="selectedType"
        :state="state"
        :available-symbols="AVAILABLE_SYMBOLS"
        :is-passphrase="isPassphrase"
        :pool-size="isPassphrase ? PASSPHRASE_WORDS.length : combinedCharset.length"
        :entropy-bits="entropyWholeBits"
        :charset-info-open="charsetInfoOpen"
        :entropy-info-open="entropyInfoOpen"
        :symbol-settings-open="symbolSettingsOpen"
        @close-charset-info="charsetInfoOpen = false"
        @close-entropy-info="entropyInfoOpen = false"
        @close-symbol-settings="symbolSettingsOpen = false"
        @toggle-charset-info="charsetInfoOpen = !charsetInfoOpen"
        @toggle-entropy-info="entropyInfoOpen = !entropyInfoOpen"
        @open-symbol-settings="symbolSettingsOpen = true"
        @update:state="state = $event"
        @update:groups="updateGroups"
        @update:word-count="updateWordCount"
        @update:chars-per-group="updateCharsPerGroup"
        @update:copy-feedback-seconds="updateCopyFeedbackSeconds"
      />

      <div id="password-generator-help"></div>

      <HistoryCard
        :open="historyOpen"
        :history="history"
        @clear-history="clearHistory"
        @close="historyOpen = false"
        @copy="copyHistoryValue"
      />

      <ReleaseNotesDialog ref="releaseNotesDialog">
        <div class="version-info">
          <p><strong>{{ isDesktopApp ? 'Desktop app' : 'Web app' }}</strong></p>
          <p>The password generator, options, defaults, entropy calculation, secure randomness, history, symbol settings, and clipboard behavior are the same in both versions.</p>
          <ul>
            <li>The desktop edition uses a resizable native window that fits the available display. On macOS, it includes dedicated space for the window controls. It also includes a startup screen, installers, and operating-system packaging.</li>
            <li>The web edition fills the browser viewport and adapts to the available screen size. On phones, its metrics stack vertically, content scrolls inside the visible app area, and spacing accounts for device safe areas.</li>
            <li>The web edition follows browser clipboard permissions, while the desktop edition uses the native app environment.</li>
            <li>Fonts can render slightly differently depending on the browser and operating system.</li>
            <li>Password history is temporary by default. You can opt in to keeping it across refreshes and restarts in Options.</li>
          </ul>
        </div>
      </ReleaseNotesDialog>
    </main>
  </div>
</template>
