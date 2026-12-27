export default class SavedPresenter {
  #view;
  #dbModel;
  #syncOutbox;
  #stories = [];

  constructor({ view, dbModel, syncOutbox }) {
    this.#view = view;
    this.#dbModel = dbModel;
    this.#syncOutbox = syncOutbox;
  }

  async loadAll() {
    this.#stories = await this.#dbModel.getAllStories();
    this.showStories(this.#view.getControls());
    await this.loadOutbox();
  }

  async loadOutbox() {
    this.#view.renderOutbox(await this.#dbModel.getOutbox());
  }

  showStories({ query, sort, filter }) {
    const keyword = query.trim().toLowerCase();

    const result = this.#stories
      .filter((story) => {
        const matchesQuery =
          !keyword ||
          story.name.toLowerCase().includes(keyword) ||
          story.description.toLowerCase().includes(keyword);
        const hasLocation = story.lat != null && story.lon != null;
        const matchesFilter =
          filter === "all" ||
          (filter === "with-location" && hasLocation) ||
          (filter === "without-location" && !hasLocation);
        return matchesQuery && matchesFilter;
      })
      .sort((a, b) => {
        switch (sort) {
          case "oldest":
            return new Date(a.createdAt) - new Date(b.createdAt);
          case "name-asc":
            return a.name.localeCompare(b.name, "id");
          case "name-desc":
            return b.name.localeCompare(a.name, "id");
          default:
            return new Date(b.createdAt) - new Date(a.createdAt);
        }
      });

    this.#view.renderStories(result, this.#stories.length);
  }

  async deleteStory(id) {
    if (!(await this.#view.confirmDelete())) return;

    await this.#dbModel.deleteStory(id);
    await this.loadAll();
  }

  async deleteOutbox(tempId) {
    await this.#dbModel.deleteFromOutbox(tempId);
    await this.loadOutbox();
  }

  async syncNow() {
    if (!navigator.onLine) {
      this.#view.showOfflineInfo();
      return;
    }

    const { failed } = await this.#syncOutbox();
    if (failed > 0) this.#view.showSyncFailed(failed);
    await this.loadAll();
  }
}
