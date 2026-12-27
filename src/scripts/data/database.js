import { openDB } from "idb";

const DATABASE_NAME = "storyapp-db";
const DATABASE_VERSION = 1;
const SAVED_STORE = "saved-stories";
const OUTBOX_STORE = "outbox";
const META_STORE = "meta";

const dbPromise = openDB(DATABASE_NAME, DATABASE_VERSION, {
  upgrade(database) {
    if (!database.objectStoreNames.contains(SAVED_STORE)) {
      database.createObjectStore(SAVED_STORE, { keyPath: "id" });
    }
    if (!database.objectStoreNames.contains(OUTBOX_STORE)) {
      database.createObjectStore(OUTBOX_STORE, {
        keyPath: "tempId",
        autoIncrement: true,
      });
    }
    if (!database.objectStoreNames.contains(META_STORE)) {
      database.createObjectStore(META_STORE);
    }
  },
});

const Database = {
  async putStory(story) {
    if (!story || !story.id) {
      throw new Error("`id` is required to save a story.");
    }
    return (await dbPromise).put(SAVED_STORE, story);
  },

  async getStory(id) {
    return (await dbPromise).get(SAVED_STORE, id);
  },

  async getAllStories() {
    return (await dbPromise).getAll(SAVED_STORE);
  },

  async deleteStory(id) {
    return (await dbPromise).delete(SAVED_STORE, id);
  },

  async isStorySaved(id) {
    return !!(await this.getStory(id));
  },

  async addToOutbox({ description, photo, lat, lon }) {
    return (await dbPromise).add(OUTBOX_STORE, {
      description,
      photo,
      lat,
      lon,
      createdAt: new Date().toISOString(),
    });
  },

  async getOutbox() {
    return (await dbPromise).getAll(OUTBOX_STORE);
  },

  async deleteFromOutbox(tempId) {
    return (await dbPromise).delete(OUTBOX_STORE, tempId);
  },

  async setMeta(key, value) {
    return (await dbPromise).put(META_STORE, value, key);
  },

  async getMeta(key) {
    return (await dbPromise).get(META_STORE, key);
  },

  async deleteMeta(key) {
    return (await dbPromise).delete(META_STORE, key);
  },
};

export default Database;
