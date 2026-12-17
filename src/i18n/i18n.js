const modules = import.meta.glob(
    "./locales/**/*.json",
    {
        eager: true,
        import: "default"
    }
);

export const Languages = {};

for (const [path, content] of Object.entries(modules)) {
    const lang = path.match(/locales\/([^/]+)\//)[1];

    if (!Languages[lang]) {
        Languages[lang] = {};
    }

    Object.assign(Languages[lang], content);
}


/**
 * Get the translated text of the given key and language, fallback to English first, key itself secondly
 * @param {string} key 
 * @param {string} language 
 * @param {Object.<string, string>} param
 * @returns {string}
 */
export function get(key, language, param = null) {
    /** @type {string} */

    if (Languages[language] === undefined) {
        // console.warn(`Language ${language} not found, fallback to English`)
        return get(key, "en", param)
    }

    let str = getStr(key, language);

    if (str === undefined) {
        if (language !== "en") {
            // console.warn(`Key ${key} not found in language ${language}, fallback to English`)
            return get(key, "en", param)
        } else {
            // console.warn(`Key ${key} not found in English, fallback to key itself`)
            return key
        }
    }

    if (param === null) {
        return str
    }

    // Match group enclosed by {}, eg
    // "{abc} sometext" -> match {abc}, group abc
    const re = /{([^}]*)}/g; 

    const matchResults = [...str.matchAll(re)];

    for (let pair of matchResults) {
        let match = pair[0];
        let group = pair[1];

        let value = param[group];

        if (value !== undefined) {
            str = str.replace(match, value)
        }
    }

    return str
}

/**
 * Get the translated string for a given key and language, language is assumed to be valid
 * Key is automatically parsed, breaked by dot
 * @param {string} key 
 * @param {string} language 
 * @returns {string}
 */
function getStr(key, language) {
    let lan = Languages[language];

    for (let path of key.split(".")) {
        lan = lan[path];
        
        if (lan === undefined) { break; }
    }

    return lan;
}
