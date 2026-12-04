// lib/cache.ts
import type { StatsRange } from "@/app/lib/stats-range";
import { redis } from "@/lib/redis";

export const cache = {
  // Get cached data with automatic JSON parsing
  async get<T>(key: string): Promise<T | null> {
    try {
      // Upstash automatically parses JSON
      const data = await redis.get<T>(key);
      return data;
    } catch (error) {
      console.error("Cache get error:", error);
      return null;
    }
  },

  async set<T>(key: string, value: T, ttl: number = 300): Promise<void> {
    try {
      await redis.set(key, value, { ex: ttl });
    } catch (error) {
      console.error("Cache set error:", error);
    }
  },

  // Delete cached data
  async del(key: string): Promise<void> {
    try {
      await redis.del(key);
    } catch (error) {
      console.error("Cache del error:", error);
    }
  },
};

export const cacheKeys = {
  userProfile: (userId: string) => `profile:public:v2:${userId}`,
  userProfileSelf: (userId: string) => `profile:self:v2:${userId}`,
  userStats: (userId: string) => `stats:${userId}`,
  statsVersion: (userId: string) => `stats:ver:${userId}`,
  statsPage: (
    userId: string,
    version: number,
    range: StatsRange,
    anchor: string,
    timeZone: string,
    thresholdHours: number
  ) =>
    `stats:v1:${userId}:v${version}:${range}:${anchor}:${timeZone}:${thresholdHours}`,
  roomData: (roomCode: string) => `room:v2:${roomCode}`,
  roomActive: (roomCode: string) => `room-active:v2:${roomCode}`,
  roomLookup: (roomCode: string, userId: string) =>
    `room-lookup:v1:${roomCode}:${userId}`,
  userRooms: (userId: string) => `rooms:user:${userId}`,
  todos: (userId: string) => `todos:${userId}`,
  activeSession: (userId: string) => `active-session:${userId}`,
};

/** Reads the per-user stats cache version. Missing or unavailable defaults to 0. */
export async function getUserStatsVersion(userId: string): Promise<number> {
  try {
    const raw = await redis.get<number | string>(
      cacheKeys.statsVersion(userId)
    );
    const version = Number(raw);
    return Number.isFinite(version) && version > 0 ? Math.floor(version) : 0;
  } catch (error) {
    console.error("Cache stats version get error:", error);
    return 0;
  }
}

/** Invalidates all cached stats pages for a user with an O(1) increment. */
export async function bumpUserStatsVersion(userId: string): Promise<void> {
  try {
    // INCR initializes a missing version key to 1.
    await redis.incr(cacheKeys.statsVersion(userId));
  } catch (error) {
    console.error("Cache stats version bump error:", error);
  }
}
