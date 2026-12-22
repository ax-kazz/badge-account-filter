# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Thunderbird（140 以降）用の WebExtension アドオンです。未読バッジ（macOS の Dock、Windows のタスクバー）を、アカウントを選んで表示します。コメントと README は日本語で書いています。UI の文言は英語と日本語に対応しています（下の「多言語対応」）。

## コマンド

- ビルド：`scripts/build.sh`。`src/` を zip して `dist/badge-account-filter-<version>.xpi` を作る（VS Code のタスク「Build .xpi」でも同じ）
- 動作確認：Thunderbird の `about:debugging` →「一時的なアドオンを読み込む」で `src/manifest.json` を選ぶ
- テストはない。動作は実際の Thunderbird で確かめる
- Markdown の lint：`.markdownlint.jsonc` の設定で `npx markdownlint-cli2 "**/*.md"` を実行する（VS Code では markdownlint 拡張機能が同じ設定を使う）
- リリース：`src/manifest.json` の `version` を上げて、同じ番号のタグ（例 `v1.0.1`）を push する。`.github/workflows/release.yml` はタグとバージョンが一致するか確かめてから、`.xpi` を GitHub Release に添付する

## 構成

処理は次の 3 層に分かれていて、`browser.storage.local` の `excluded` キー（バッジに数えない**アカウント ID** の配列）でつながっています。

1. `src/options.js`：設定画面。チェックボックスの状態を `excluded` に書き込むだけで、Experiment API は呼ばない
2. `src/background.js`：`storage.onChanged`、アカウントの追加と削除、起動時をきっかけに、`excluded` を読んで `browser.badgeFilter.setExcludedAccounts()` に渡す
3. `src/api/implementation.js`：特権コンテキストで動く Experiment API（スキーマは `src/api/schema.json`）。アカウント ID を incoming server の **key**（`server1` など）に変換して持っておく。`before-count-unread-for-folder` という observer 通知を受けたら、除外したサーバーのフォルダについて `nsISupportsPRBool` を `false` にする。そのあと `recount()` で件数を数え直す

## Thunderbird 本体に依存している部分

- `recount()` は、Thunderbird の `MailNotificationService` が起動時に件数を数える処理をまねている。`countUnread()`、`unreadCount`、内部メソッドの `_notifyListeners()` を直接使っているので、Thunderbird 側が変わると壊れやすい。変更するときは本体の `MailNotificationService.sys.mjs` と照らし合わせる
- `rss` と `nntp` のアカウントは本体がバッジに数えないので、`recount()` と `options.js` の両方で飛ばしている。片方を変えたら、もう片方もそろえる
- `useNewCountInBadge`（`mail.biff.use_new_count_in_badge`、「新着数」表示）が有効なときは何もしない
- `onShutdown` では、アプリの終了でなければ observer を外して数え直し、全アカウントを数える状態に戻す
- Experiment API を使うので、インストール時に「すべての権限」を求める警告が出る

## 多言語対応

- UI の文言は `src/_locales/en/messages.json` と `src/_locales/ja/messages.json` に書く。Thunderbird の表示言語に合うものが使われ、どちらでもないときは `default_locale` の英語になる。文言を足すときは両方のファイルにキーを足す
- `manifest.json` の説明は `__MSG_extensionDescription__` で参照する
- JS では `browser.i18n.getMessage("キー")` で取り出す
- 設定画面の HTML は自動では置き換わらないので、要素に `data-i18n="キー"` を付けておき、`options.js` の冒頭で文言を流し込む
