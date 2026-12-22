<!-- markdownlint-disable-next-line MD033 -->
# <img src="src/icon.svg" width="48" height="48" align="absmiddle" alt=""> Badge Account Filter for Thunderbird

Thunderbird の未読バッジ（macOS の Dock、Windows のタスクバー）を、アカウントを選んで表示するためのアドオンです。

Choose which accounts count toward Thunderbird's unread badge (macOS Dock / Windows taskbar).

## 特徴

- バッジの未読数をアカウントを選んで表示します
- 複数のアカウントを選ぶと、それぞれを合算した未読数が表示されます
- バッジの描画は Thunderbird 本体のまま（Mac・Windows 共通で動作）

## 動作環境

- Thunderbird 140 以降
- 未読数を表示するバッジが対象（`mail.biff.use_new_count_in_badge` が `true` の「新着数」表示には、効果がありません）

## インストール

1. [Releases](../../releases) から最新の `.xpi` をダウンロード
2. Thunderbird の ☰ →「アドオンとテーマ」→ 歯車 →「ファイルからアドオンをインストール…」

## 使い方

アドオン一覧の「Badge Account Filter」→「設定」で、バッジに反映したくないアカウントの「チェック」を外してください。

後から追加したアカウントは、「チェック」を入れた状態となり、バッジに反映されます。アカウント追加後は、適宜設定を見直してください。

## 仕組み

Thunderbird の `MailNotificationService` は、各フォルダの未読をバッジに数える前に `before-count-unread-for-folder` を通知し、その `nsISupportsPRBool` を `false` にされたフォルダを数えません。このアドオンは Experiment API でこの通知を受け、除外したアカウントのフォルダを外したうえで、本体と同じ方法で件数を数え直します。

Experiment API を使うため、インストール時に「すべての権限」を求める警告が表示されます。

## 開発

``` text
src/            アドオン本体（manifest.json ほか）
src/api/        Experiment API（schema.json / implementation.js）
scripts/build.sh  src/ を dist/*.xpi にまとめる
```

- ビルド：`scripts/build.sh`（VS Code では「タスクの実行」→「Build .xpi」）
- 動作確認：Thunderbird の「アドオンのデバッグ」（`about:debugging`）→「一時的なアドオンを読み込む」で `src/manifest.json` を選ぶ
- リリース：`src/manifest.json` の `version` を上げ、同じ番号のタグ（例 `v1.0.1`）を push すると、GitHub Actions が `.xpi` を Release に添付する

## ライセンス

[MIT](LICENSE)
