"use strict";

/* global ChromeUtils, Ci */

var { ExtensionCommon } = ChromeUtils.importESModule(
  "resource://gre/modules/ExtensionCommon.sys.mjs"
);
var { MailServices } = ChromeUtils.importESModule(
  "resource:///modules/MailServices.sys.mjs"
);
var { MailNotificationService } = ChromeUtils.importESModule(
  "resource:///modules/MailNotificationService.sys.mjs"
);

// Thunderbird 本体（MailNotificationService）が、フォルダの未読を
// バッジに数える前に送ってくる通知。subject の data を false にすると数えない。
const TOPIC = "before-count-unread-for-folder";

// 除外するサーバーのキー（server1 など）
let excludedServerKeys = new Set();
let registered = false;

const observer = {
  observe(subject, topic, folderURI) {
    if (topic != TOPIC || excludedServerKeys.size == 0) {
      return;
    }
    try {
      const folder = MailServices.folderLookup.getFolderForURL(folderURI);
      const key = folder?.server?.key;
      if (key && excludedServerKeys.has(key)) {
        subject.QueryInterface(Ci.nsISupportsPRBool).data = false;
      }
    } catch (e) {
      console.error("Badge Account Filter:", e);
    }
  },
};

// 本体の起動時と同じ方法で全アカウントを数え直し、バッジを更新させる
function recount() {
  if (MailNotificationService.useNewCountInBadge) {
    // 「新着数」モードのバッジは対象外（未読数モードのみ）
    return;
  }
  let total = 0;
  for (const server of MailServices.accounts.allServers) {
    if (server.type == "rss" || server.type == "nntp") {
      continue;
    }
    if (server.rootFolder) {
      total += MailNotificationService.countUnread(server.rootFolder);
    }
  }
  MailNotificationService.unreadCount = total;
  MailNotificationService._notifyListeners(total);
}

function register() {
  if (!registered) {
    Services.obs.addObserver(observer, TOPIC);
    registered = true;
  }
}

function unregister() {
  if (registered) {
    Services.obs.removeObserver(observer, TOPIC);
    registered = false;
  }
}

var badgeFilter = class extends ExtensionCommon.ExtensionAPI {
  onShutdown(isAppShutdown) {
    if (isAppShutdown) {
      return;
    }
    // アドオンを無効化・削除したら、全アカウントを数える状態に戻す
    excludedServerKeys = new Set();
    unregister();
    try {
      recount();
    } catch (e) {
      console.error("Badge Account Filter:", e);
    }
  }

  getAPI() {
    return {
      badgeFilter: {
        async setExcludedAccounts(accountIds) {
          const keys = new Set();
          for (const id of accountIds || []) {
            const server = MailServices.accounts.getAccount(id)?.incomingServer;
            if (server) {
              keys.add(server.key);
            }
          }
          excludedServerKeys = keys;
          register();
          recount();
        },
      },
    };
  }
};
