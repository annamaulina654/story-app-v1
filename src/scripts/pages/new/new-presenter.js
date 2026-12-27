import { isNetworkError } from "../../utils/sync";

export default class NewPresenter {
  #view;
  #model;
  #dbModel;

  constructor({ view, model, dbModel }) {
    this.#view = view;
    this.#model = model;
    this.#dbModel = dbModel;
  }

  validateDescription(description) {
    if (!description) {
      this.#view.showDescriptionError();
      return false;
    } else {
      this.#view.hideDescriptionError();
      return true;
    }
  }

  validatePhoto(photo) {
    if (!photo) {
      this.#view.showPhotoMissingWarning();
      return false;
    }

    if (photo.size > 1000000) {
      this.#view.showPhotoSizeError();
      return false;
    }

    return true;
  }

  async storeNewStory(data) {
    const isDescriptionValid = this.validateDescription(data.description);

    if (!isDescriptionValid) return;

    const isPhotoValid = this.validatePhoto(data.photo);

    if (!isPhotoValid) return;

    this.#view.showSubmitLoadingButton();

    if (!navigator.onLine) {
      await this.#saveOffline(data);
      this.#view.hideSubmitLoadingButton();
      return;
    }

    try {
      const response = await this.#model.storeNewStory(data);

      if (response.error || !response.ok) {
        console.error("storeNewStory: response:", response);
        this.#view.storeFailed(response.message);
        return;
      }
      this.#view.storeSuccessfully(response.message);
    } catch (error) {
      console.error("storeNewStory: error:", error);
      if (isNetworkError(error)) {
        await this.#saveOffline(data);
      } else {
        this.#view.storeFailed(error.message);
      }
    } finally {
      this.#view.hideSubmitLoadingButton();
    }
  }

  async #saveOffline(data) {
    try {
      await this.#dbModel.addToOutbox(data);
      this.#view.storedOffline();
    } catch (error) {
      console.error("saveOffline: error:", error);
      this.#view.storeFailed("Gagal menyimpan cerita secara offline.");
    }
  }
}
