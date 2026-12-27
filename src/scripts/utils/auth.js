import { getActiveRoute } from "../routes/url-parser";
import { ACCESS_TOKEN_KEY } from "../config";
import Database from "../data/database";

export function getAccessToken() {
  try {
    const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);

    if (accessToken === "null" || accessToken === "undefined" || !accessToken) {
      return null;
    }

    return accessToken;
  } catch (error) {
    console.error("getAccessToken: error:", error);
    return null;
  }
}

export function saveAccessToken(token) {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
    Database.setMeta(ACCESS_TOKEN_KEY, token).catch(console.error);
    return true;
  } catch (error) {
    console.error("saveAccessToken: error:", error);
    return false;
  }
}

export function removeAccessToken() {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    Database.deleteMeta(ACCESS_TOKEN_KEY).catch(console.error);
    return true;
  } catch (error) {
    console.error("removeAccessToken: error:", error);
    return false;
  }
}

const unauthenticatedRoutesOnly = ["/login", "/register"];

export function checkUnauthenticatedRouteOnly(page) {
  const url = getActiveRoute();
  const isLogin = !!getAccessToken();

  if (unauthenticatedRoutesOnly.includes(url) && isLogin) {
    window.location.hash = "#/";
    return null;
  }

  return page;
}

export function checkAuthenticatedRoute(page) {
  const isLogin = !!getAccessToken();

  if (!isLogin) {
    window.location.hash = "#/login";
    return null;
  }

  return page;
}

export function getLogout() {
  removeAccessToken();
  window.location.hash = "#/login";
}
