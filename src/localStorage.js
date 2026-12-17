const languageKey = "language"
const languageDefault = "en"

const fontSizeKey = "fontSize"
const fontSizeDefault = "100"

class Var {
    constructor(key, defaultValue) {
        this.key = key
        this.defaultValue = defaultValue
    }

    set(value) {
        localStorage.setItem(this.key, value)
    }

    get() {
        return localStorage.getItem(this.key) ?? this.defaultValue
    }
}

export const language = new Var(languageKey, languageDefault)
export const fontSize = new Var(fontSizeKey, fontSizeDefault)

