import { Injectable } from '@angular/core';

const maxAge = 30000;
@Injectable()
export class CacheService {

  cache = new Map();

  get(key: any) {

    const cached = this.cache.get(key);

    if (!cached) {
      return undefined;
    }

    const isExpired = cached.lastRead < (Date.now() - maxAge);
    const expired = isExpired ? 'expired ' : '';
    return cached.data;
  }

  put(key: any, data: any): void {

    this.cache.delete(key);

    const entry = {
      key: key,
      data: data,
      lastRead: Date.now()
    };

    this.cache.set(key, entry);

    const expired = Date.now() - maxAge;
    this.cache.forEach(expiredEntry => {
      if (expiredEntry.lastRead < expired) {
        this.cache.delete(expiredEntry.key);
      }
    });
  }
}
