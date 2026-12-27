import Swal from "sweetalert2";
import Database from "../data/database";
import { storeNewStory } from "../data/api";
import { getAccessToken } from "./auth";
import { ACCESS_TOKEN_KEY } from "../config";

const RETRY_INTERVAL = 30000;
let isSyncing = false;

export function isNetworkError(error) {
  return !navigator.onLine || error instanceof TypeError;
}

export async function syncOutbox({ silent = false } = {}) {
  if (isSyncing || !navigator.onLine || !getAccessToken()) {
    return { sent: 0, failed: 0 };
  }

  isSyncing = true;
  let sent = 0;
  let failed = 0;

  try {
    const items = await Database.getOutbox();

    for (const item of items) {
      try {
        const response = await storeNewStory({
          description: item.description,
          photo: item.photo,
          lat: item.lat,
          lon: item.lon,
        });

        if (response.ok && !response.error) {
          await Database.deleteFromOutbox(item.tempId);
          sent += 1;
        } else {
          failed += 1;
        }
      } catch (error) {
        console.error("syncOutbox: error:", error);
        failed += 1;
      }
    }
  } finally {
    isSyncing = false;
  }

  if (sent > 0) {
    document.dispatchEvent(
      new CustomEvent("outbox-synced", { detail: { sent, failed } }),
    );

    if (!silent) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `${sent} cerita offline berhasil disinkronkan`,
        showConfirmButton: false,
        timer: 3000,
      });
    }
  }

  return { sent, failed };
}

export function setupAutoSync() {
  const token = getAccessToken();
  if (token) Database.setMeta(ACCESS_TOKEN_KEY, token).catch(console.error);

  window.addEventListener("online", () => {
    syncOutbox();
  });

  if (navigator.onLine) {
    syncOutbox();
  }

  setInterval(() => syncOutbox(), RETRY_INTERVAL);
}
