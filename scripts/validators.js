// validators.js

// Description: no leading/trailing spaces, collapse doubles
export function validateDescription(desc) {
    const pattern = /^\S(?:.*\S)?$/;
    return pattern.test(desc);
}

// Amount: number with up to 2 decimals
export function validateAmount(amount) {
    const pattern = /^(0|[1-9]\d*)(\.\d{1,2})?$/;
    return pattern.test(amount.toString());
}

// Date: YYYY-MM-DD
export function validateDate(date) {
    const pattern = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    return pattern.test(date);
}

// Category: letters, spaces, hyphens
export function validateCategory(cat) {
    const pattern = /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/;
    return pattern.test(cat);
}

// Advanced regex example: catch duplicate words
export function hasDuplicateWords(text) {
    const pattern = /\b(\w+)\s+\1\b/i;
    return pattern.test(text);
}
