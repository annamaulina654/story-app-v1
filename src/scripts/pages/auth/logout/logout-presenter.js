import Database from "../../../data/database";
import { ACCESS_TOKEN_KEY } from "../../../config";

export default class LogoutPresenter {
  #view;

  constructor({ view }) {
    this.#view = view;
  }

  executeLogout() {
    setTimeout(async () => {
      localStorage.clear();
      sessionStorage.clear();
      await Database.deleteMeta(ACCESS_TOKEN_KEY).catch(console.error);

      this.#view.redirectToLogin();
    }, 800);
  }
}
