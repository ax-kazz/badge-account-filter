"use strict";

// data-i18n 属性に書いたキーの文言（_locales/*/messages.json）を流し込む
document.documentElement.lang = browser.i18n.getUILanguage();
for (const el of document.querySelectorAll("[data-i18n]")) {
  el.textContent = browser.i18n.getMessage(el.dataset.i18n);
}

async function render() {
  const list = document.getElementById("list");
  const accounts = await browser.accounts.list(false);
  const { excluded } = await browser.storage.local.get("excluded");
  const excludedSet = new Set(Array.isArray(excluded) ? excluded : []);

  for (const account of accounts) {
    if (account.type == "rss" || account.type == "nntp") {
      continue;
    }
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = !excludedSet.has(account.id);
    box.addEventListener("change", async () => {
      if (box.checked) {
        excludedSet.delete(account.id);
      } else {
        excludedSet.add(account.id);
      }
      await browser.storage.local.set({ excluded: [...excludedSet] });
    });

    const type = document.createElement("span");
    type.className = "type";
    type.textContent = `(${account.type})`;

    label.append(box, " ", account.name, type);
    list.append(label);
  }
}

render();
