import "@fontsource-variable/plus-jakarta-sans";
import "@fortawesome/fontawesome-free/css/fontawesome.css";
import "@fortawesome/fontawesome-free/css/solid.css";
import "@fortawesome/fontawesome-free/css/regular.css";
import "tiny-slider/dist/tiny-slider.css";
import "leaflet/dist/leaflet.css";
import "../styles/styles.css";
import "../styles/responsives.css";

import App from "./pages/app";
import Camera from "./utils/camera";
import { registerServiceWorker } from './utils';
import { setupAutoSync } from './utils/sync';

document.addEventListener("DOMContentLoaded", async () => {
  const app = new App({
    content: document.getElementById("main-content"),
    drawerButton: document.getElementById("drawer-button"),
    drawerNavigation: document.getElementById("navigation-drawer"),
    skipLinkButton: document.getElementById("skip-link"),
  });

  await registerServiceWorker();
  setupAutoSync();

  window.addEventListener("hashchange", async () => {
    Camera.stopAllStreams();
    await app.renderPage();
  });

  await app.renderPage();
});
