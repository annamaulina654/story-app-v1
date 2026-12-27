import {
  generateLoaderAbsoluteTemplate,
  generateStoryItemTemplate,
  generateStoriesListEmptyTemplate,
  generateStoriesListErrorTemplate,
  escapeHtml,
} from "../../templates";
import HomePresenter from "./home-presenter";
import Map from "../../utils/map";
import * as DicodingStoryAPI from "../../data/api";
import Database from "../../data/database";
import Swal from "sweetalert2";

export default class HomePage {
  #presenter = null;
  #map = null;
  #stories = [];

  async render() {
    return `
      <div class="home-layout">
      <section class="home-map" aria-label="Peta cerita">
        <div class="reports-list__map__container">
          <div id="map" class="reports-list__map"></div>
          <div id="map-loading-container"></div>
        </div>
      </section>

      <section class="home-feed">
        <h1 class="section-title">Cerita Terbaru</h1>

        <div class="reports-list__container">
          <div id="reports-list"></div>
          <div id="reports-list-loading-container"></div>
        </div>
      </section>
      </div>
    `;
  }

  async afterRender() {
    this.#presenter = new HomePresenter({
      view: this,
      model: DicodingStoryAPI,
      dbModel: Database,
    });

    await this.#presenter.initialGalleryAndMap();
  }

  populateStoriesList(message, stories) {
    if (stories.length <= 0) {
      this.populateStoriesListEmpty();
      return;
    }

    this.#stories = stories;

    const html = stories.reduce((accumulator, story) => {
      return accumulator.concat(generateStoryItemTemplate(story));
    }, "");

    document.getElementById("reports-list").innerHTML = `
      <div class="stories-list-container">${html}</div>
    `;

    this.#bindSaveButtons();
  }

  #bindSaveButtons() {
    const container = document.querySelector(
      "#reports-list .stories-list-container",
    );

    container.addEventListener("click", (event) => {
      const button = event.target.closest(".save-story-button");
      if (!button || button.disabled) return;

      const story = this.#stories.find(
        (item) => item.id === button.dataset.storyid,
      );
      if (story) this.#presenter.saveStory(story);
    });
  }

  markStorySaved(id) {
    const button = [...document.querySelectorAll(".save-story-button")].find(
      (item) => item.dataset.storyid === id,
    );
    if (!button) return;

    button.disabled = true;
    button.innerHTML = '<i class="fas fa-bookmark"></i> Tersimpan';
  }

  saveStorySuccessfully() {
    Swal.fire({
      toast: true,
      position: "top-end",
      icon: "success",
      title: "Cerita disimpan ke perangkat",
      showConfirmButton: false,
      timer: 1800,
    });
  }

  saveStoryFailed() {
    Swal.fire({
      icon: "error",
      title: "Gagal",
      text: "Cerita gagal disimpan.",
    });
  }

  addStoryMarker({ name, description, lat, lon }) {
    if (!this.#map) return;

    this.#map.addMarker(
      [lat, lon],
      { alt: `Lokasi cerita dari ${name}` },
      { content: `<b>${escapeHtml(name)}</b><br>${escapeHtml(description)}` },
    );
  }

  populateStoriesListEmpty() {
    document.getElementById("reports-list").innerHTML =
      generateStoriesListEmptyTemplate();
  }

  populateStoriesListError(message) {
    document.getElementById("reports-list").innerHTML =
      generateStoriesListErrorTemplate(message);
  }

  async initialMap() {
    this.#map = await Map.build("#map", {
      zoom: 10,
      locate: true,
    });
  }

  showMapLoading() {
    document.getElementById("map-loading-container").innerHTML =
      generateLoaderAbsoluteTemplate();
  }

  hideMapLoading() {
    document.getElementById("map-loading-container").innerHTML = "";
  }

  showLoading() {
    document.getElementById("reports-list-loading-container").innerHTML =
      generateLoaderAbsoluteTemplate();
  }

  hideLoading() {
    document.getElementById("reports-list-loading-container").innerHTML = "";
  }
}
