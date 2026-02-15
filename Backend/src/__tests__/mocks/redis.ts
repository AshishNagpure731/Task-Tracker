// Simple in-memory cache for testing
const cache = new Map<string, string>();

export const redisClient = {
  isOpen: true,
  
  set: (key: string, value: string, callback?: Function) => {
    cache.set(key, value);
    if (callback) callback(null);
  },
  
  setEx: (key: string, expiry: number, value: string, callback?: Function) => {
    cache.set(key, value);
    if (callback) callback(null);
  },
  
  get: (key: string, callback?: Function) => {
    const value = cache.get(key) || null;
    if (callback) callback(null, value);
    return value;
  },
  
  del: (key: string, callback?: Function) => {
    cache.delete(key);
    if (callback) callback(null);
  },
  
  flushAll: (callback?: Function) => {
    cache.clear();
    if (callback) callback(null);
  },
  
  // For cleanup in tests
  _clear: () => {  // ← Add this method
    cache.clear();
  }
};

export const connectRedis = async (): Promise<void> => {
  console.log('✅ Mock Redis Connected');
  return Promise.resolve();
};

export const setCache = async (
  key: string,
  value: any,
  expiryInSeconds: number = 3600
): Promise<void> => {
  try {
    cache.set(key, JSON.stringify(value));
  } catch (error) {
    console.error('Cache set error:', error);
  }
};

export const getCache = async (key: string): Promise<any | null> => {
  try {
    const data = cache.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
};

export const deleteCache = async (key: string): Promise<void> => {
  try {
    cache.delete(key);
  } catch (error) {
    console.error('Cache delete error:', error);
  }
};

export const clearAllCache = async (): Promise<void> => {
  try {
    cache.clear();
  } catch (error) {
    console.error('Cache clear error:', error);
  }
};