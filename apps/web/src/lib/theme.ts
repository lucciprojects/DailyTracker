// Theme helpers. DOM data-theme is the applied source of truth; localStorage stores explicit user preference only.

export type Theme = "light" | "dark";
export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "theme";
const THEME_EVENT = "themechange";

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

function readStoredPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isTheme(value) ? value : "system";
  } catch {
    return "system";
  }
}

function getSystemTheme(): Theme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function resolveTheme(preference: ThemePreference): Theme {
  return preference === "system" ? getSystemTheme() : preference;
}

function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function notifyThemeChange(): void {
  window.dispatchEvent(new Event(THEME_EVENT));
}

// In-memory preference keeps UI/state consistent when localStorage is unavailable.
let memoryPreference: ThemePreference = readStoredPreference();

export function getThemePreference(): ThemePreference {
  return memoryPreference;
}

export function setThemePreferenceMode(preference: ThemePreference): void {
  memoryPreference = preference;

  if (preference === "system") {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures (private mode / restricted storage).
    }
  } else {
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Ignore storage failures (private mode / restricted storage).
    }
  }

  applyTheme(resolveTheme(preference));
  notifyThemeChange();
}

export function subscribeThemeChange(onStoreChange: () => void): () => void {
  const onThemeEvent = () => onStoreChange();
  window.addEventListener(THEME_EVENT, onThemeEvent);
  return () => {
    window.removeEventListener(THEME_EVENT, onThemeEvent);
  };
}

let removeThemeSync: (() => void) | null = null;

export function initThemeSync(): () => void {
  if (typeof window === "undefined") return () => {};
  if (removeThemeSync) return removeThemeSync;

  const media = typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  const onSystemChange = () => {
    // Only follow system changes when there is no explicit preference (including in-memory).
    if (memoryPreference !== "system") return;
    applyTheme(getSystemTheme());
    notifyThemeChange();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    memoryPreference = readStoredPreference();
    applyTheme(resolveTheme(memoryPreference));
    notifyThemeChange();
  };

  if (media) {
    if (typeof media.addEventListener === "function") media.addEventListener("change", onSystemChange);
    else media.addListener(onSystemChange);
  }
  window.addEventListener("storage", onStorage);

  removeThemeSync = () => {
    if (media) {
      if (typeof media.removeEventListener === "function") media.removeEventListener("change", onSystemChange);
      else media.removeListener(onSystemChange);
    }
    window.removeEventListener("storage", onStorage);
    removeThemeSync = null;
  };

  return removeThemeSync;
}

const hot = (import.meta as ImportMeta & { hot?: { dispose(cb: () => void): void } }).hot;
hot?.dispose(() => {
  removeThemeSync?.();
});
