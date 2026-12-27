import routes from "../routes/routes";
import { getActiveRoute } from "../routes/url-parser";
import {
  generateMainNavigationListTemplate,
  generateAuthenticatedNavigationListTemplate,
  generateSubscribeButtonTemplate,
  generateUnauthenticatedNavigationListTemplate,
  generateUnsubscribeButtonTemplate,
} from "../templates";
import { isServiceWorkerAvailable } from "../utils";
import { getAccessToken } from "../utils/auth";
import {
  isCurrentPushSubscriptionAvailable,
  subscribe,
  unsubscribe,
} from "../utils/notification-helper";

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #skipLinkButton = null;

  constructor({ drawerNavigation, drawerButton, content, skipLinkButton }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = drawerNavigation;
    this.#skipLinkButton = skipLinkButton;

    this._setupDrawer();
    this._setupSkipLink();
  }

  _setupSkipLink() {
    if (this.#skipLinkButton && this.#content) {
      this.#skipLinkButton.addEventListener("click", (event) => {
        event.preventDefault();
        this.#content.focus();
        this.#content.scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  _setupDrawer() {
    this.#drawerButton.addEventListener("click", () => {
      const isOpen = this.#navigationDrawer.classList.toggle("open");
      this.#drawerButton.setAttribute("aria-expanded", String(isOpen));
    });

    document.body.addEventListener("click", (event) => {
      if (
        !this.#navigationDrawer.contains(event.target) &&
        !this.#drawerButton.contains(event.target)
      ) {
        this._closeDrawer();
      }

      this.#navigationDrawer.querySelectorAll("a").forEach((link) => {
        if (link.contains(event.target)) {
          this._closeDrawer();
        }
      });
    });
  }

  _closeDrawer() {
    this.#navigationDrawer.classList.remove("open");
    this.#drawerButton.setAttribute("aria-expanded", "false");
  }

  _markActiveLink() {
    const route = getActiveRoute();
    this.#navigationDrawer.querySelectorAll("a").forEach((link) => {
      if (link.getAttribute("href") === `#${route}`) {
        link.setAttribute("aria-current", "page");
      }
    });
    document.body.classList.toggle(
      "auth-page",
      ["/login", "/register"].includes(route),
    );
  }

  _renderNavigation() {
    try {
      console.log("Mencoba me-render navigasi...");
      const navlistMain = document.getElementById("navlist-main");
      const navlist = document.getElementById("navlist");

      if (!navlistMain || !navlist) {
        console.error(
          "Elemen navlist-main atau navlist tidak ditemukan di index.html!",
        );
        return;
      }

      navlistMain.innerHTML = generateMainNavigationListTemplate();

      const accessToken = getAccessToken();
      console.log(
        "Status Token:",
        accessToken ? "Ada Token" : "Tidak Ada Token",
      );

      if (accessToken) {
        navlist.innerHTML = generateAuthenticatedNavigationListTemplate();
      } else {
        navlist.innerHTML = generateUnauthenticatedNavigationListTemplate();
      }

      this._markActiveLink();

      console.log("Navigasi berhasil di-render ke layar!");
    } catch (error) {
      console.error("Terjadi error saat me-render navigasi:", error);
    }
  }

  async #setupPushNotification() {
    const pushNotificationTools = document.getElementById(
      "push-notification-tools",
    );
    if (!pushNotificationTools) return;

    const isSubscribed = await isCurrentPushSubscriptionAvailable();

    if (isSubscribed) {
      pushNotificationTools.innerHTML = generateUnsubscribeButtonTemplate();
      document
        .getElementById("unsubscribe-button")
        .addEventListener("click", () => {
          unsubscribe().finally(() => {
            this.#setupPushNotification();
          });
        });

      return;
    }

    pushNotificationTools.innerHTML = generateSubscribeButtonTemplate();
    document
      .getElementById("subscribe-button")
      .addEventListener("click", () => {
        subscribe().finally(() => {
          this.#setupPushNotification();
        });
      });
  }

  async renderPage() {
    this._renderNavigation();

    if (isServiceWorkerAvailable()) {
      this.#setupPushNotification().catch(console.error);
    }

    try {
      const url = getActiveRoute();
      let page = routes[url];

      if (!page) {
        console.error("Halaman tidak ditemukan untuk URL:", url);
        return;
      }

      if (typeof page === "function") {
        page = await page();
      }

      if (!page) return;

      const updateDOM = async () => {
        this.#content.innerHTML = await page.render();
        window.scrollTo(0, 0);
      };

      if (document.startViewTransition) {
        const transition = document.startViewTransition(updateDOM);

        transition.ready.catch(() => {});
        await transition.updateCallbackDone;
      } else {
        await updateDOM();
      }

      await page.afterRender();
    } catch (error) {
      console.error("Terjadi error saat memuat halaman:", error);
    }
  }
}

export default App;
