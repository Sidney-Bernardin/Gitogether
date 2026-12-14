/** @import {CacheEntry, CacheHandler} from "next/cache" */
/** @import {SetOptions} from "redis" */

import { PHASE_PRODUCTION_BUILD } from "next/constants.js";
import { inspect } from "node:util";
import { createClient } from "redis";

const REDIS_ENTRY_PREFIX = "entry";
const REDIS_TAG_PREFIX = "tag";
const REDIS_TAG_INVALIDATION_TTL = 60 * 60 * 24 * 30;

let redis = createClient({
  url: process.env.REDIS_NEXTJS_URL,
  socket: {
    reconnectStrategy:
      process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD ? false : undefined,
  },
});

redis.on("error", (err) => {
  console.error("Redis connection failed:", inspect(err));
});

try {
  await redis.connect();
} catch (err) {
  throw new Error(inspect(err));
}

const tagInvalidations = new Map();

// Allows deduplicating and coalescing the handler's refresh calls.
const REFRESH_COOLDOWN_MS = 250;
/** @type {Promise<void> | undefined} */
let refreshPromise = undefined;
/** @type {number} */
let lastRefreshDate = 0;

/**
 * @typedef {Omit<CacheEntry, "value"> & {
 *   value: string
 * }} RedisEntry
 */

/** @type {CacheHandler} */
const cacheHandler = {
  async set(key, cacheEntryPromise) {
    console.debug(`cache: set ${key}`);

    try {
      const entry = await cacheEntryPromise;

      // Read the entry's value.
      const reader = entry.value.getReader();
      /** @type {Uint8Array[]} */
      const chunks = []; //
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
      }

      /** @type {RedisEntry} */
      const redisEntry = {
        value: Buffer.concat(chunks).toString("base64"),
        tags: entry.tags,
        stale: entry.stale,
        timestamp: entry.timestamp,
        expire: entry.expire,
        revalidate: entry.revalidate,
      };

      /** @type {SetOptions} */
      const redisOpts = {
        expiration: Number.isFinite(entry.expire)
          ? { type: "EX", value: Math.max(1, Math.ceil(entry.expire)) }
          : undefined,
      };

      await redis.set(
        `${REDIS_ENTRY_PREFIX}: ${key}`,
        JSON.stringify(redisEntry),
        redisOpts,
      );
    } catch (err) {
      console.error("cache set failed:", new Error(inspect(err)));
    }
  },

  async get(key, softTags) {
    console.debug(`cache: get ${key}`);

    try {
      const entryStr = await redis.get(`${REDIS_ENTRY_PREFIX}: ${key}`);
      if (!entryStr) return undefined;

      /** @type {RedisEntry} */
      const entry = JSON.parse(entryStr);

      // The entry is invalidated whenever one of it's tags are invalidated
      // after the entry was created.
      for (const tag of [...entry.tags, ...softTags]) {
        const invalidationDate = tagInvalidations.get(tag);
        if (invalidationDate > entry.timestamp) {
          return undefined;
        }
      }

      return {
        ...entry,
        value: new ReadableStream({
          start(controller) {
            controller.enqueue(Buffer.from(entry.value, "base64"));
            controller.close();
          },
        }),
      };
    } catch (err) {
      console.error("cache get failed:", new Error(inspect(err)));
      return undefined;
    }
  },

  async getExpiration(tags) {
    console.debug(`cache: getExpiration ${tags}`);

    // Return the date of the most recently invalidated tag.
    let latest = 0;
    for (const tag of tags) {
      const invalidationDate = tagInvalidations.get(tag) || 0;
      if (invalidationDate > latest) latest = invalidationDate;
    }
    return latest;
  },

  async updateTags(tags, durations) {
    console.debug(`cache: updateTags ${tags}`);

    try {
      if (tags.length === 0) return;

      const now = Date.now();

      // Set new tag invalidations locally.
      for (const tag of tags) {
        tagInvalidations.set(tag, now);
      }

      // Set new tag invalidations in Redis.
      const multi = redis.multi();
      for (const tag of tags) {
        multi.set(`${REDIS_TAG_PREFIX}: ${tag}`, String(now), {
          expiration: { type: "EX", value: REDIS_TAG_INVALIDATION_TTL },
        });
      }
      await multi.exec();
    } catch (err) {
      console.error("cache update-tags failed:", new Error(inspect(err)));
    }
  },

  async refreshTags() {
    // Deduples and coalesces the real refreshTags implementaion.

    if (refreshPromise) return refreshPromise;
    if (Date.now() - lastRefreshDate < REFRESH_COOLDOWN_MS) return;

    refreshPromise = refreshTags()
      .catch((err) => {
        console.error("cache refresh-tags failed:", new Error(inspect(err)));
      })
      .finally(() => {
        refreshPromise = undefined;
      });

    return refreshPromise;
  },
};

/** @type {CacheHandler["refreshTags"]} */
const refreshTags = async () => {
  console.log("cache: refreshTags");

  // Get all tag keys from Redis.
  /** @type {string[][]} */
  const keyChunks = [];
  for await (const keys of redis.scanIterator({
    MATCH: `${REDIS_TAG_PREFIX} * `,
    COUNT: 1000,
  })) {
    if (keys.length === 0) continue;
    keyChunks.push(keys);
  }

  // Get all tag values from Redis.
  const pipeline = redis.multi();
  for (const keys of keyChunks) {
    pipeline.mGet(keys);
  }
  /** @type {(string | null)[][]} */
  const invalidationChunks = await pipeline.execAsPipelineTyped();

  // Set each newer invalidation to tagInvalidations.
  keyChunks.forEach((keys, chunkIdx) => {
    keys.forEach((key, idx) => {
      const invalidationDate = invalidationChunks[chunkIdx][idx];
      if (!invalidationDate) return;

      const tag = key.slice(REDIS_TAG_PREFIX.length);
      const newInvalidation = Number(invalidationDate);

      if (newInvalidation > tagInvalidations.get(tag)) {
        tagInvalidations.set(tag, newInvalidation);
      }
    });
  });

  lastRefreshDate = Date.now();
};

export default cacheHandler;
