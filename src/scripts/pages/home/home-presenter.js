export default class HomePresenter {
  #view;
  #model;
  #dbModel;

  constructor({ view, model, dbModel }) {
    this.#view = view;
    this.#model = model;
    this.#dbModel = dbModel;
  }

  async showStoriesListMap() {
    this.#view.showMapLoading();
    try {
      await this.#view.initialMap();
    } catch (error) {
      console.error("showStoriesListMap: error:", error);
    } finally {
      this.#view.hideMapLoading();
    }
  }

  async initialGalleryAndMap() {
    const mapReady = this.showStoriesListMap();
    const stories = await this.#loadStories();

    await mapReady;
    stories.forEach((story) => {
      if (story.lat != null && story.lon != null) {
        this.#view.addStoryMarker(story);
      }
    });
  }

  async #loadStories() {
    this.#view.showLoading();
    try {
      const { message, stories } = await this.#fetchStories();
      this.#view.populateStoriesList(message, stories);
      await this.#markSavedStories(stories);
      return stories;
    } catch (error) {
      console.error("loadStories: error:", error);
      this.#view.populateStoriesListError(error.message);
      return [];
    } finally {
      this.#view.hideLoading();
    }
  }

  async #fetchStories() {
    let response;
    try {
      response = await this.#model.getAllStories();
    } catch (error) {
      const stories = await this.#dbModel.getAllStories();
      if (stories.length === 0) throw error;
      return { message: "Menampilkan cerita tersimpan.", stories };
    }

    if (response.error || !response.ok) {
      throw new Error(response.message);
    }
    return { message: response.message, stories: response.listStory };
  }

  async #markSavedStories(stories) {
    const savedIds = new Set(
      (await this.#dbModel.getAllStories()).map((story) => story.id),
    );
    stories
      .filter((story) => savedIds.has(story.id))
      .forEach((story) => this.#view.markStorySaved(story.id));
  }

  async saveStory(story) {
    try {
      await this.#dbModel.putStory(story);
      this.#view.markStorySaved(story.id);
      this.#view.saveStorySuccessfully();
    } catch (error) {
      console.error("saveStory: error:", error);
      this.#view.saveStoryFailed();
    }
  }
}
