/**
 * Crypto polyfill for React Native.
 * Replaces Node.js `crypto.createHash('sha256')` with js-sha256.
 *
 * No Buffer dependency — all operations return hex strings.
 */

import { sha256 } from 'js-sha256';

class Hash {
  private inner: any;
  constructor() {
    this.inner = sha256.create();
  }
  update(data: string | Uint8Array | number[]): Hash {
    const str = typeof data === 'string' ? data : Array.from(data).map(b => String.fromCharCode(b)).join('');
    this.inner.update(str);
    return this;
  }
  digest(encoding?: string): string {
    const hex = this.inner.hex();
    if (encoding === 'hex' || !encoding) return hex;
    // For Buffer-like usage — RN doesn't have Buffer, but return hex anyway
    // which is compatible for all our use cases (seeded-rng)
    return hex;
  }
}

const crypto = {
  createHash(_algorithm: string): Hash {
    return new Hash();
  },
  randomBytes(size: number): Uint8Array {
    const bytes = new Uint8Array(size);
    for (let i = 0; i < size; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
    return bytes;
  },
  getRandomValues: (array: Uint8Array): Uint8Array => {
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
    return array;
  },
};

export default crypto;
export { Hash };
