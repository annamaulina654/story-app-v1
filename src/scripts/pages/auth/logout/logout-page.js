import LogoutPresenter from "./logout-presenter";

export default class LogoutPage {
  #presenter = null;

  async render() {
    return `
      <section class="container logout-message">
        <div class="loader"></div>
        <p>Sedang keluar dari akun...</p>
      </section>
    `;
  }

  async afterRender() {
    this.#presenter = new LogoutPresenter({ view: this });

    this.#presenter.executeLogout();
  }

  redirectToLogin() {
    window.location.hash = "#/login";
    window.location.reload();
  }
}
