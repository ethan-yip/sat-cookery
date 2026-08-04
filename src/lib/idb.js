// Tiny IndexedDB key/value helper — used to cache the ~3MB question bank so
// repeat loads are instant and work offline. No dependency.
const DB_NAME = 'sat-cookery'
const STORE = 'kv'

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

export async function idbGet(key) {
  try {
    const db = await open()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readonly').objectStore(STORE).get(key)
      tx.onsuccess = () => resolve(tx.result)
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    return undefined
  }
}

export async function idbSet(key, val) {
  try {
    const db = await open()
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite').objectStore(STORE).put(val, key)
      tx.onsuccess = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  } catch {
    /* ignore cache failures */
  }
}
