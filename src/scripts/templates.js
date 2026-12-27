import { showFormattedDate } from "./utils";

export function generateLoaderTemplate() {
  return `<div class="loader"></div>`;
}

export function generateLoaderAbsoluteTemplate() {
  return `<div class="loader loader-absolute"></div>`;
}

export function generateAuthPanelTemplate() {
  const pin = (x, y, size) => `
    <g transform="translate(${x} ${y}) scale(${size})">
      <path d="M0 0C-9-13-15-20-15-29a15 15 0 1 1 30 0C15-20 9-13 0 0Z" fill="#fff"/>
      <circle cy="-29" r="6" fill="#6a2fb5"/>
    </g>`;

  return `
    <div class="auth-panel">
      <svg class="auth-panel__route" viewBox="0 0 500 700" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <path d="M40 660C150 640 120 540 230 520S400 500 380 400 440 270 520 250" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 14"/>
        ${pin(230, 520, 1.3)}${pin(380, 400, 1.9)}${pin(75, 648, 1)}
      </svg>
      <p class="auth-panel__text">Setiap cerita punya tempatnya.</p>
    </div>
  `;
}

export function generateMainNavigationListTemplate() {
  return `
    <li><a id="story-list-button" href="#/">Beranda</a></li>
    <li><a id="saved-button" href="#/saved">Tersimpan</a></li>
    <li><a id="about-button" href="#/about">Tentang</a></li>

  `;
}

export function generateUnauthenticatedNavigationListTemplate() {
  return `
    <li><a id="login-button" href="#/login">Masuk</a></li>
    <li><a id="register-button" href="#/register" class="btn">Daftar</a></li>
  `;
}

export function generateAuthenticatedNavigationListTemplate() {
  return `
    <li id="push-notification-tools" class="push-notification-tools"></li>    
    <li><a id="new-story-button" href="#/new" class="btn"><i class="fas fa-plus"></i> Buat Cerita</a></li>
    <li><a id="logout-button" href="#/logout" class="logout-text"><i class="fas fa-sign-out-alt"></i> Keluar</a></li>
  `;
}

export function generateStoriesListEmptyTemplate() {
  return `
    <div class="empty-state">
      <h2>Belum Ada Cerita</h2>
      <p>Jadilah yang pertama membagikan momen Anda!</p>
    </div>
  `;
}

export function generateStoriesListErrorTemplate(message) {
  return `
    <div class="error-state">
      <h2>Gagal Memuat Cerita</h2>
      <p>${message || "Silakan periksa koneksi internet Anda."}</p>
    </div>
  `;
}

export function generateStoryDetailErrorTemplate(message) {
  return `
    <div class="error-state">
      <h2>Gagal Memuat Detail Cerita</h2>
      <p>${message || "Cerita mungkin telah dihapus atau koneksi terputus."}</p>
    </div>
  `;
}

export function generateStoryItemTemplate({
  id,
  name,
  description,
  photoUrl,
  createdAt,
}) {
  const dateFormatted = showFormattedDate(createdAt, "id-ID");

  return `
    <article tabindex="0" class="story-item" data-storyid="${escapeHtml(id)}">
      <div class="story-item__image-container">
        <img class="story-item__image" src="${escapeHtml(photoUrl)}" alt="Foto unggahan ${escapeHtml(name)}" loading="lazy">
      </div>
      <div class="story-item__header">
        <div class="story-item__avatar">${escapeHtml(name.charAt(0).toUpperCase())}</div>
        <div class="story-item__author-info">
          <h2 class="story-item__name">${escapeHtml(name)}</h2>
          <span class="story-item__date">${dateFormatted}</span>
        </div>
      </div>
      
      <div class="story-item__body">
        <p class="story-item__description">${escapeHtml(description)}</p>
        <div class="story-item__actions">
          <a class="btn btn-outline story-item__read-more" href="#/stories/${escapeHtml(id)}">Lihat Detail</a>
          <button type="button" class="btn btn-outline save-story-button" data-storyid="${escapeHtml(id)}" aria-label="Simpan cerita ${escapeHtml(name)} ke perangkat">
            <i class="far fa-bookmark"></i> Simpan
          </button>
        </div>
      </div>
    </article>
  `;
}

export function generateStoryDetailTemplate({
  name,
  description,
  photoUrl,
  createdAt,
  lat,
  lon,
}) {
  const dateFormatted = showFormattedDate(createdAt, "id-ID");

  return `
    <div class="story-detail-wrapper">
      
      <a href="#/" class="btn-back-link">
        <i class="fas fa-arrow-left"></i> Kembali ke Beranda
      </a>

      <div class="story-detail-main">
        <div class="story-detail-image-box">
          <img class="story-detail-image" src="${escapeHtml(photoUrl)}" alt="Foto dari ${escapeHtml(name)}">
        </div>

        <div class="story-detail-content">
          <h1 class="story-detail-title">Cerita ${escapeHtml(name)}</h1>
          <p class="story-detail-date"><i class="far fa-calendar-alt"></i> ${dateFormatted}</p>
          <h2>Deskripsi</h2>
          <p class="story-detail-description">${escapeHtml(description)}</p>
        </div>
      </div>

      ${
        lat != null && lon != null
          ? `
        <div class="story-detail-map-box">
          <h2>Lokasi</h2>
          <div class="map-container-relative">
            <div id="map" class="story-detail-map"></div>
            <div id="map-loading-container"></div>
          </div>
          <p class="story-detail-coords">Latitude: ${lat} | Longitude: ${lon}</p>
        </div>
      `
          : `
        <div class="story-detail-map-box">
          <h2>Lokasi</h2>
          <p class="story-detail-no-location">Pengguna tidak menyertakan lokasi pada cerita ini.</p>
        </div>
      `
      }
      
      </div>
  `;
}

export function generateSubscribeButtonTemplate() {
  return `
    <button id="subscribe-button" type="button" class="btn btn-outline subscribe-button">
      <i class="far fa-bell"></i> Aktifkan Notifikasi
    </button>
  `;
}

export function generateUnsubscribeButtonTemplate() {
  return `
    <button id="unsubscribe-button" type="button" class="btn btn-outline unsubscribe-button">
      <i class="fas fa-bell-slash"></i> Matikan Notifikasi
    </button>
  `;
}

export function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function generateSavedStoryItemTemplate({
  id,
  name,
  description,
  photoUrl,
  createdAt,
  lat,
  lon,
}) {
  const dateFormatted = showFormattedDate(createdAt, "id-ID");

  return `
    <article tabindex="0" class="story-item" data-storyid="${escapeHtml(id)}">
      <div class="story-item__image-container">
        <img class="story-item__image" src="${escapeHtml(photoUrl)}" alt="Foto unggahan ${escapeHtml(name)}" loading="lazy">
      </div>
      <div class="story-item__header">
        <div class="story-item__avatar">${escapeHtml(name.charAt(0).toUpperCase())}</div>
        <div class="story-item__author-info">
          <h2 class="story-item__name">${escapeHtml(name)}</h2>
          <span class="story-item__date">${dateFormatted}${lat && lon ? ' <i class="fas fa-map-marker-alt" aria-label="Memiliki lokasi"></i>' : ""}</span>
        </div>
      </div>
      <div class="story-item__body">
        <p class="story-item__description">${escapeHtml(description)}</p>
        <div class="story-item__actions">
          <a class="btn btn-outline story-item__read-more" href="#/stories/${escapeHtml(id)}">Lihat Detail</a>
          <button type="button" class="btn btn-danger delete-saved-button" data-storyid="${escapeHtml(id)}" aria-label="Hapus cerita ${escapeHtml(name)} dari tersimpan">
            <i class="fas fa-trash"></i> Hapus
          </button>
        </div>
      </div>
    </article>
  `;
}

export function generateOutboxItemTemplate({
  tempId,
  description,
  createdAt,
  photoPreviewUrl,
}) {
  return `
    <article class="story-item story-item--pending" data-tempid="${tempId}">
      ${
        photoPreviewUrl
          ? `<div class="story-item__image-container"><img class="story-item__image" src="${photoPreviewUrl}" alt="Pratinjau foto cerita yang belum terkirim"></div>`
          : ""
      }
      <div class="story-item__header">
        <div class="story-item__avatar"><i class="fas fa-clock"></i></div>
        <div class="story-item__author-info">
          <h2 class="story-item__name">Menunggu koneksi</h2>
          <span class="story-item__date">${showFormattedDate(createdAt, "id-ID")}</span>
        </div>
      </div>
      <div class="story-item__body">
        <p class="story-item__description">${escapeHtml(description)}</p>
        <div class="story-item__actions">
          <button type="button" class="btn btn-danger delete-outbox-button" data-tempid="${tempId}" aria-label="Batalkan pengiriman cerita ini">
            <i class="fas fa-trash"></i> Batalkan
          </button>
        </div>
      </div>
    </article>
  `;
}
