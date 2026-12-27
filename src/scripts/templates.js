import { showFormattedDate } from "./utils";

export function generateLoaderTemplate() {
  return `<div class="loader"></div>`;
}

export function generateLoaderAbsoluteTemplate() {
  return `<div class="loader loader-absolute"></div>`;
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
      <div class="story-item__header">
        <div class="story-item__avatar">${escapeHtml(name.charAt(0).toUpperCase())}</div>
        <div class="story-item__author-info">
          <h2 class="story-item__name">${escapeHtml(name)}</h2>
          <span class="story-item__date">${dateFormatted}</span>
        </div>
      </div>
      
      <div class="story-item__image-container">
        <img class="story-item__image" src="${escapeHtml(photoUrl)}" alt="Foto unggahan ${escapeHtml(name)}" loading="lazy">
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

      <div class="story-detail-header">
        <h1 class="story-detail-title">Cerita ${escapeHtml(name)}</h1>
        <p class="story-detail-date"><i class="fas fa-calendar-alt"></i> Diunggah pada: ${dateFormatted}</p>
      </div>

      <div class="story-detail-image-box">
        <img class="story-detail-image" src="${escapeHtml(photoUrl)}" alt="Foto dari ${escapeHtml(name)}">
      </div>

      <div class="story-detail-content">
        <h2>Deskripsi</h2>
        <p class="story-detail-description">${escapeHtml(description)}</p>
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
          <div style="background: #f1f5f9; padding: 30px; border-radius: 12px; text-align: center; color: #64748b;">
            <i class="fas fa-map-marker-slash" style="font-size: 2rem; margin-bottom: 10px;"></i>
            <p>Pengguna tidak menyertakan lokasi pada cerita ini.</p>
          </div>
        </div>
      `
      }
      
      </div>
  `;
}

export function generateSubscribeButtonTemplate() {
  return `
    <button id="subscribe-button" class="btn subscribe-button">
      Subscribe <i class="fas fa-bell"></i>
    </button>
  `;
}

export function generateUnsubscribeButtonTemplate() {
  return `
    <button id="unsubscribe-button" class="btn unsubscribe-button">
      Unsubscribe <i class="fas fa-bell-slash"></i>
    </button>
  `;
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateSavedStoryItemTemplate({ id, name, description, photoUrl, createdAt, lat, lon }) {
  const dateFormatted = showFormattedDate(createdAt, 'id-ID');

  return `
    <article tabindex="0" class="story-item" data-storyid="${escapeHtml(id)}">
      <div class="story-item__header">
        <div class="story-item__avatar">${escapeHtml(name.charAt(0).toUpperCase())}</div>
        <div class="story-item__author-info">
          <h2 class="story-item__name">${escapeHtml(name)}</h2>
          <span class="story-item__date">${dateFormatted}${lat && lon ? ' · <i class="fas fa-map-marker-alt" aria-label="Memiliki lokasi"></i>' : ''}</span>
        </div>
      </div>
      <div class="story-item__image-container">
        <img class="story-item__image" src="${escapeHtml(photoUrl)}" alt="Foto unggahan ${escapeHtml(name)}" loading="lazy">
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

export function generateOutboxItemTemplate({ tempId, description, createdAt, photoPreviewUrl }) {
  return `
    <article class="story-item story-item--pending" data-tempid="${tempId}">
      <div class="story-item__header">
        <div class="story-item__avatar"><i class="fas fa-clock"></i></div>
        <div class="story-item__author-info">
          <h2 class="story-item__name">Menunggu koneksi</h2>
          <span class="story-item__date">${showFormattedDate(createdAt, 'id-ID')}</span>
        </div>
      </div>
      ${
        photoPreviewUrl
          ? `<div class="story-item__image-container"><img class="story-item__image" src="${photoPreviewUrl}" alt="Pratinjau foto cerita yang belum terkirim"></div>`
          : ''
      }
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
