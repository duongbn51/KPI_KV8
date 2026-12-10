const DB_NAME = 'KBNN_KPI_KV8_APP';
const DB_VER = 5;
const DB = {
  db: null,
  async open() {
    if (this.db) return this.db;
    this.db = await new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, DB_VER);
      r.onupgradeneeded = e => {
        const db = e.target.result;
        ['scores', 'officers', 'vtvl', 'congviec', 'meta', 'departments', 'evaluations'].forEach(name => {
          if (!db.objectStoreNames.contains(name)) {
            const opts = name === 'scores' ? { keyPath: 'id', autoIncrement: true } : { keyPath: name === 'meta' ? 'key' : 'id' };
            const store = db.createObjectStore(name, opts);
            if (name === 'scores') store.createIndex('byEmpMonth', ['employeeId', 'year', 'month']);
            if (name === 'congviec') store.createIndex('byVTVL', 'maVTVL');
            if (name === 'vtvl') store.createIndex('byPhong', 'phong');
          }
        });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return this.db;
  },
  async put(store, v) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      const rq = tx.objectStore(store).put(v);
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
  },
  async add(store, v) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tx = db.transaction(store, 'readwrite');
      const rq = tx.objectStore(store).add(v);
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => rej(rq.error);
    });
  },
  async getAll(store) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const rq = db.transaction(store, 'readonly').objectStore(store).getAll();
      rq.onsuccess = () => res(rq.result || []);
      rq.onerror = () => rej(rq.error);
    });
  },
  async clear(store) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const rq = db.transaction(store, 'readwrite').objectStore(store).clear();
      rq.onsuccess = () => res();
      rq.onerror = () => rej(rq.error);
    });
  },
  async delete(store, key) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const rq = db.transaction(store, 'readwrite').objectStore(store).delete(key);
      rq.onsuccess = () => res();
      rq.onerror = () => rej(rq.error);
    });
  }
};
window.DB = DB;
