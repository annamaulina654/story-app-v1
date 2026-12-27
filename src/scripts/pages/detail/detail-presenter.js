export default class DetailPresenter {
  #storyId;
  #view;
  #apiModel;
  #dbModel;

  constructor(storyId, { view, apiModel, dbModel }) {
    this.#storyId = storyId;
    this.#view = view;
    this.#apiModel = apiModel;
    this.#dbModel = dbModel;
  }

  async showStoryDetail() {
    this.#view.showStoryDetailLoading();
    try {
      const { message, story } = await this.#fetchStory();

      this.#view.populateStoryDetail(message, story);

      if (story.lat != null && story.lon != null) {
        await this.#view.drawMap(story.lat, story.lon, story.name);
      }
    } catch (error) {
      console.error("showStoryDetail: error:", error);
      this.#view.populateStoryDetailError(error.message);
    } finally {
      this.#view.hideStoryDetailLoading();
    }
  }

  async #fetchStory() {
    let response;
    try {
      response = await this.#apiModel.getStoryById(this.#storyId);
    } catch (error) {
      const story = await this.#findOfflineStory();
      if (!story) throw error;
      return { message: "Menampilkan data offline.", story };
    }

    if (response.error || !response.ok) {
      throw new Error(response.message);
    }
    return { message: response.message, story: response.story };
  }

  async #findOfflineStory() {
    const savedStory = await this.#dbModel.getStory(this.#storyId);
    if (savedStory) return savedStory;

    try {
      const { listStory = [] } = await this.#apiModel.getAllStories();
      return listStory.find((story) => story.id === this.#storyId);
    } catch {
      return undefined;
    }
  }
}
