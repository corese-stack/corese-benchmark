(() => {
  "use strict";

  const footer = document.querySelector("footer.corese-footer");
  if (!footer) return;

  function safeHref(raw) {
    if (!raw || typeof raw !== "string") return null;
    try {
      const url = new URL(raw.trim());
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function parseExtraLinks(raw) {
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function createExternalLink(label, href, classNames = []) {
    const safeUrl = safeHref(href);
    if (!safeUrl || !label) return null;
    const a = document.createElement("a");
    a.href = safeUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = label;
    classNames.filter(Boolean).forEach((cls) => a.classList.add(cls));
    return a;
  }

  function createSection(label) {
    const section = document.createElement("div");
    section.className = "corese-legal-dialog__section";
    const heading = document.createElement("span");
    heading.className = "corese-legal-dialog__label";
    heading.textContent = label;
    section.appendChild(heading);
    return section;
  }

  function appendSeparatorIfNeeded(container) {
    if (container.childElementCount === 0) return;
    const sep = document.createElement("span");
    sep.className = "corese-footer__sep";
    sep.setAttribute("aria-hidden", "true");
    sep.textContent = "•";
    container.appendChild(sep);
  }

  function buildFooterLinks() {
    const row = document.createElement("div");
    row.className = "corese-footer__links";

    const legalBtn = document.createElement("button");
    legalBtn.type = "button";
    legalBtn.className = "corese-footer__link";
    legalBtn.id = "legal-btn";
    legalBtn.textContent = "Legal & Privacy";

    const nodes = [
      createExternalLink("Corese Project", "https://project.inria.fr/corese/", ["corese-footer__link"]),
      createExternalLink("Inria Wimmics", "https://team.inria.fr/wimmics/", ["corese-footer__link"])
    ];

    for (const extra of parseExtraLinks(footer.dataset.extraLinks)) {
      const extraClasses = ["corese-footer__link"];
      if (typeof extra?.className === "string") {
        extraClasses.push(...extra.className.split(/\s+/).filter(Boolean));
      }
      nodes.push(createExternalLink(extra?.label, extra?.href, extraClasses));
    }

    nodes.push(
      legalBtn,
      createExternalLink("Repository", footer.dataset.repoUrl, ["corese-footer__link"])
    );

    nodes.filter(Boolean).forEach((node) => {
      appendSeparatorIfNeeded(row);
      row.appendChild(node);
    });

    footer.replaceChildren(row);
    return legalBtn;
  }

  function buildPublisherSection() {
    const section = createSection("Publisher");

    const p1 = document.createElement("p");
    p1.className = "corese-legal-dialog__text";
    p1.textContent = "Inria (National Institute for Research in Digital Science and Technology) — Centre Inria d'Université Côte d'Azur, Wimmics joint research team (Inria, CNRS, Université Côte d'Azur).";

    const p2 = document.createElement("p");
    p2.className = "corese-legal-dialog__text";
    p2.textContent = "2004 route des Lucioles, BP 93, 06902 Sophia Antipolis Cedex, France.";

    const p3 = document.createElement("p");
    p3.className = "corese-legal-dialog__text";
    p3.append("Publication director: Legal representative of Inria · Contact: ");
    const contactLink = createExternalLink("team.inria.fr/wimmics/contact", "https://team.inria.fr/wimmics/contact/");
    if (contactLink) p3.appendChild(contactLink);

    section.append(p1, p2, p3);
    return section;
  }

  function buildHostingSection() {
    const section = createSection("Hosting");
    const p = document.createElement("p");
    p.className = "corese-legal-dialog__text";
    p.textContent = "GitHub Pages — GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.";
    section.appendChild(p);
    return section;
  }

  function buildPrivacySection() {
    const section = createSection("Privacy");
    const p = document.createElement("p");
    p.className = "corese-legal-dialog__text";
    const storageCode = document.createElement("code");
    storageCode.textContent = "localStorage";
    p.append(
      "Static site with no analytics or tracking cookies. Browser ",
      storageCode,
      " is used solely to save your display theme preference (System, Light, or Dark). Web fonts are loaded from Google Fonts."
    );
    section.appendChild(p);
    return section;
  }

  function buildLicensesSection() {
    const section = createSection("Licenses");

    const coreseP = document.createElement("p");
    coreseP.className = "corese-legal-dialog__text";
    coreseP.textContent = "Corese is open-source software distributed under the CeCILL-C license.";
    section.appendChild(coreseP);

    const extraText = footer.dataset.extraLicense?.trim();
    if (extraText) {
      const extraP = document.createElement("p");
      extraP.className = "corese-legal-dialog__text";
      extraP.append(extraText);
      const licenseLink = createExternalLink(
        footer.dataset.extraLicenseLinkLabel,
        footer.dataset.extraLicenseLinkUrl
      );
      if (licenseLink) {
        extraP.append(" ", licenseLink, ".");
      }
      section.appendChild(extraP);
    }

    return section;
  }

  function buildLegalDialog() {
    const existing = document.getElementById("legal-modal");
    if (existing) existing.remove();

    const dialog = document.createElement("dialog");
    dialog.id = "legal-modal";
    dialog.className = "corese-legal-dialog";
    dialog.setAttribute("aria-labelledby", "corese-legal-title");

    const inner = document.createElement("div");
    inner.className = "corese-legal-dialog__inner";

    const header = document.createElement("div");
    header.className = "corese-legal-dialog__header";

    const title = document.createElement("h3");
    title.className = "corese-legal-dialog__title";
    title.id = "corese-legal-title";
    title.textContent = "Legal Notice & Privacy";

    const closeIconBtn = document.createElement("button");
    closeIconBtn.type = "button";
    closeIconBtn.className = "corese-legal-dialog__close";
    closeIconBtn.id = "legal-close-btn";
    closeIconBtn.setAttribute("aria-label", "Close dialog");
    closeIconBtn.textContent = "×";

    header.append(title, closeIconBtn);

    const body = document.createElement("div");
    body.className = "corese-legal-dialog__body";
    body.append(
      buildPublisherSection(),
      buildHostingSection(),
      buildPrivacySection(),
      buildLicensesSection()
    );

    const modalFooter = document.createElement("div");
    modalFooter.className = "corese-legal-dialog__footer";

    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "corese-legal-dialog__btn";
    okBtn.id = "legal-ok-btn";
    okBtn.textContent = "Close";
    modalFooter.appendChild(okBtn);

    inner.append(header, body, modalFooter);
    dialog.appendChild(inner);
    document.body.appendChild(dialog);

    return { dialog, closeIconBtn, okBtn };
  }

  let previousHash = "";

  function isDialogOpen(dialog) {
    return Boolean(dialog.open || dialog.hasAttribute("open"));
  }

  function restoreHashOnClose() {
    if (window.location.hash === "#legal") {
      const targetHash = previousHash && previousHash !== "#legal" ? previousHash : "";
      history.replaceState(null, "", `${window.location.pathname}${window.location.search}${targetHash}`);
    }
    previousHash = "";
  }

  function openDialog(dialog, updateHash = false) {
    if (updateHash && window.location.hash !== "#legal") {
      previousHash = window.location.hash;
      history.replaceState(null, "", `${window.location.pathname}${window.location.search}#legal`);
    }
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else if (dialog.hasAttribute("open")) {
      dialog.removeAttribute("open");
    }
    restoreHashOnClose();
  }

  const legalBtn = buildFooterLinks();
  const { dialog, closeIconBtn, okBtn } = buildLegalDialog();

  function syncFromHash() {
    if (window.location.hash === "#legal") {
      openDialog(dialog, false);
    } else if (isDialogOpen(dialog)) {
      closeDialog(dialog);
    }
  }

  legalBtn.addEventListener("click", () => openDialog(dialog, true));
  closeIconBtn.addEventListener("click", () => closeDialog(dialog));
  okBtn.addEventListener("click", () => closeDialog(dialog));
  dialog.addEventListener("close", restoreHashOnClose);
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) closeDialog(dialog);
  });
  window.addEventListener("hashchange", syncFromHash);
  window.addEventListener("popstate", syncFromHash);

  syncFromHash();
})();
