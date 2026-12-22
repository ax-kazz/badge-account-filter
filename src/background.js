"use strict";

// 保存形式: { excluded: ["account1", ...] }（バッジに数えないアカウント）
async function apply() {
  const { excluded } = await browser.storage.local.get("excluded");
  await browser.badgeFilter.setExcludedAccounts(
    Array.isArray(excluded) ? excluded : []
  );
}

browser.storage.onChanged.addListener((changes, area) => {
  if (area == "local" && "excluded" in changes) {
    apply();
  }
});

// アカウントの追加・削除後にも数え直す
browser.accounts.onCreated?.addListener(apply);
browser.accounts.onDeleted?.addListener(apply);

apply();
