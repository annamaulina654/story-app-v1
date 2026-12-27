import Swal from "sweetalert2";
import Database from "../../data/database";
import { syncOutbox } from "../../utils/sync";
import SavedPresenter from "./saved-presenter";
import {
  generateSavedStoryItemTemplate,
  generateOutboxItemTemplate,
} from "../../templates";

export default class SavedPage {
  #presenter = null;
  #previewUrls = [];
  #onSynced = () => this.#presenter.loadAll();

  async render() {
    return `
      <section class="container saved-page">
        <h1 class="section-title">Cerita Tersimpan</h1>

        <section aria-labelledby="outbox-title" id="outbox-section" class="saved-outbox" hidden>
          <div class="saved-outbox__header">
            <h2 id="outbox-title">Menunggu Sinkronisasi</h2>
            <button id="sync-now-button" type="button" class="btn btn-outline">
              <i class="fas fa-sync"></i> Sinkronkan Sekarang
            </button>
          </div>
          <p class="form-help-text">Cerita ini dibuat saat offline dan akan dikirim otomatis saat koneksi kembali.</p>
          <div id="outbox-list" class="stories-list-container"></div>
        </section>

        <form id="saved-controls" class="saved-controls" role="search" aria-label="Cari dan urutkan cerita tersimpan">
          <div class="form-control">
            <label for="saved-search">Cari</label>
            <input id="saved-search" type="search" placeholder="Cari nama atau deskripsi..." autocomplete="off">
          </div>
          <div class="form-control">
            <label for="saved-sort">Urutkan</label>
            <select id="saved-sort">
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="name-asc">Nama A–Z</option>
              <option value="name-desc">Nama Z–A</option>
            </select>
          </div>
          <div class="form-control">
            <label for="saved-filter">Filter</label>
            <select id="saved-filter">
              <option value="all">Semua</option>
              <option value="with-location">Memiliki lokasi</option>
              <option value="without-location">Tanpa lokasi</option>
            </select>
          </div>
        </form>

        <p id="saved-count" class="form-help-text" aria-live="polite"></p>
        <div id="saved-list" class="stories-list-container"></div>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new SavedPresenter({
      view: this,
      dbModel: Database,
      syncOutbox,
    });

    const controls = document.getElementById("saved-controls");
    controls.addEventListener("submit", (event) => event.preventDefault());
    ["input", "change"].forEach((type) =>
      controls.addEventListener(type, () =>
        this.#presenter.showStories(this.getControls()),
      ),
    );

    document.getElementById("saved-list").addEventListener("click", (event) => {
      const button = event.target.closest(".delete-saved-button");
      if (button) this.#presenter.deleteStory(button.dataset.storyid);
    });

    document
      .getElementById("outbox-list")
      .addEventListener("click", (event) => {
        const button = event.target.closest(".delete-outbox-button");
        if (button) this.#presenter.deleteOutbox(Number(button.dataset.tempid));
      });

    document
      .getElementById("sync-now-button")
      .addEventListener("click", () => this.#presenter.syncNow());

    document.addEventListener("outbox-synced", this.#onSynced);
    window.addEventListener("hashchange", () => this.#cleanup(), {
      once: true,
    });

    await this.#presenter.loadAll();
  }

  #cleanup() {
    document.removeEventListener("outbox-synced", this.#onSynced);
    this.#previewUrls.forEach((url) => URL.revokeObjectURL(url));
    this.#previewUrls = [];
  }

  getControls() {
    return {
      query: document.getElementById("saved-search").value,
      sort: document.getElementById("saved-sort").value,
      filter: document.getElementById("saved-filter").value,
    };
  }

  renderStories(stories, total) {
    document.getElementById("saved-count").textContent =
      `${stories.length} dari ${total} cerita ditampilkan`;

    const list = document.getElementById("saved-list");
    if (total === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <h2>Belum Ada Cerita Tersimpan</h2>
          <p>Tekan tombol "Simpan" pada cerita di beranda agar bisa dibaca saat offline.</p>
        </div>`;
      return;
    }

    if (stories.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <h2>Tidak Ditemukan</h2>
          <p>Coba ubah kata kunci atau filter pencarian.</p>
        </div>`;
      return;
    }

    list.innerHTML = stories.map(generateSavedStoryItemTemplate).join("");
  }

  renderOutbox(items) {
    this.#previewUrls.forEach((url) => URL.revokeObjectURL(url));
    this.#previewUrls = [];

    const section = document.getElementById("outbox-section");
    section.hidden = items.length === 0;

    document.getElementById("outbox-list").innerHTML = items
      .map((item) => {
        let photoPreviewUrl = "";
        if (item.photo) {
          photoPreviewUrl = URL.createObjectURL(item.photo);
          this.#previewUrls.push(photoPreviewUrl);
        }
        return generateOutboxItemTemplate({ ...item, photoPreviewUrl });
      })
      .join("");
  }

  async confirmDelete() {
    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "Hapus cerita ini?",
      text: "Cerita akan dihapus dari penyimpanan perangkat.",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
      confirmButtonColor: "#bf2636",
    });
    return isConfirmed;
  }

  showOfflineInfo() {
    Swal.fire({
      icon: "info",
      title: "Masih offline",
      text: "Sambungkan perangkat ke internet terlebih dahulu.",
    });
  }

  showSyncFailed(count) {
    Swal.fire({
      icon: "error",
      title: "Sinkronisasi Gagal",
      text: `${count} cerita belum terkirim. Silakan coba lagi.`,
    });
  }
}
