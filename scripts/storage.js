// storage.js

const STORAGE_KEY = 'finance:data';

// Load transactions from localStorage
export function load() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// Save transactions to localStorage
export function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
