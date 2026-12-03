(() => {
  "use strict";

  const trigger = document.querySelector(".menu__trigger");
  const list = document.getElementById("suite-menu");

  if (trigger && list) {
    const setOpen = (open) => {
      trigger.setAttribute("aria-expanded", String(open));
      list.hidden = !open;
    };

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(list.hidden);
    });

    document.addEventListener("click", (e) => {
      if (!list.hidden && !list.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !list.hidden) {
        setOpen(false);
        trigger.focus();
      }
    });
  }

  // 3-state theme management: System (default) -> Light -> Dark -> System
  const themeToggle = document.querySelector(".theme-toggle");
  if (!themeToggle) return;

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const MODES = ["system", "light", "dark"];
  const LABELS = {
    system: "Theme: System (automatic)",
    light: "Theme: Light",
    dark: "Theme: Dark"
  };

  const getSavedMode = () => {
    const raw = localStorage.getItem("corese-theme-mode");
    const mode = raw === "auto" ? "system" : raw;
    return MODES.includes(mode) ? mode : "system";
  };

  const applyTheme = (mode) => {
    let resolved = mode;
    if (mode === "system") {
      resolved = mediaQuery.matches ? "dark" : "light";
    }
    document.documentElement.dataset.theme = resolved;
    themeToggle.dataset.themeMode = mode;
    themeToggle.setAttribute("aria-label", LABELS[mode]);
    themeToggle.setAttribute("title", LABELS[mode]);
    window.dispatchEvent(new CustomEvent("theme-changed", { detail: { theme: resolved } }));
  };

  let currentMode = getSavedMode();
  applyTheme(currentMode);

  themeToggle.addEventListener("click", () => {
    const nextIdx = (MODES.indexOf(currentMode) + 1) % MODES.length;
    currentMode = MODES[nextIdx];
    if (currentMode === "system") {
      localStorage.removeItem("corese-theme-mode");
      localStorage.removeItem("corese-theme");
    } else {
      localStorage.setItem("corese-theme-mode", currentMode);
    }
    applyTheme(currentMode);
  });

  mediaQuery.addEventListener("change", () => {
    if (currentMode === "system") {
      applyTheme("system");
    }
  });
})();
