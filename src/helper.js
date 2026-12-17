export function round(number, digits = 0) {
    const x = 10 ** digits

    return Math.round(number * x) / x
}

// Source - https://stackoverflow.com/a/2440723
// Posted by Matt, modified by community. See post 'Timeline' for change history
// Retrieved 2026-10-28, License - CC BY-SA 3.0
/**
 * Move element in an array, change the original array
 * @param {Array} arr 
 * @param {number} from 
 * @param {number} to 
 */
export function moveElement(arr, from, to) {
    arr.splice(to, 0, arr.splice(from, 1)[0]);
}

export async function writeToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true
    } catch (error) {
        console.error(error.message);
        return false
    }
}