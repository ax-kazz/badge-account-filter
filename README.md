# <img src="src/icon.svg" width="48" height="48" align="absmiddle" alt=""> Badge Account Filter for Thunderbird

Thunderbird の未読バッジ（macOS の Dock、Windows のタスクバー）に数えるアカウントを選べるアドオンです。

Choose which accounts count toward Thunderbird's unread badge (macOS Dock / Windows taskbar).

## 特徴

- アカウントごとに「バッジに数える／数えない」を切り替えられる
- バッジの描画は Thunderbird 本体のまま（Mac・Windows 共通で動作）
- 後から追加したアカウントは「数える」側になる
- アドオンを無効にすると、全アカウントを数える状態に戻る

## 動作環境

- Thunderbird 140 以降
- 未読数を表示するバッジが対象（`mail.biff.use_new_count_in_badge` が `true` の「新着数」表示には効かない）

## インストール

1. [Releases](../../releases) から最新の `.xpi` をダウンロード
2. Thunderbird の ☰ →「アドオンとテーマ」→ 歯車 →「ファイルからアドオンをインストール…」

## 使い方

アドオン一覧の「Badge Account Filter」→「設定」で、バッジに数えないアカウントのチェックを外します。変更はすぐ反映されます。

## 仕組み

Thunderbird の `MailNotificationService` は、各フォルダの未読をバッジに数える前に `before-count-unread-for-folder` を通知し、その `nsISupportsPRBool` を `false` にされたフォルダを数えません。このアドオンは Experiment API でこの通知を受け、除外したアカウントのフォルダを外したうえで、本体と同じ方法で件数を数え直します。

Experiment API を使うため、インストール時に「すべての権限」を求める警告が表示されます。

## 開発

```
src/            アドオン本体（manifest.json ほか）
src/api/        Experiment API（schema.json / implementation.js）
scripts/build.sh  src/ を dist/*.xpi にまとめる
```

- ビルド：`scripts/build.sh`（VS Code では「タスクの実行」→「Build .xpi」）
- 動作確認：Thunderbird の「アドオンのデバッグ」（`about:debugging`）→「一時的なアドオンを読み込む」で `src/manifest.json` を選ぶ
- リリース：`src/manifest.json` の `version` を上げ、同じ番号のタグ（例 `v1.0.1`）を push すると、GitHub Actions が `.xpi` を Release に添付する

## ライセンス

[MIT](LICENSE)
