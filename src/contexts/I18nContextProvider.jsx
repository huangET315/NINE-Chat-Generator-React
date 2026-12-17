import { createContext, useState } from "react"
import * as storage from '../localStorage.js'
import * as i18n from '../i18n/i18n.js'

/**
 * @callback I18nGetFunction
 * @param {string} key 
 * @param {string} [forceLan=null]
 * @param {Object.<string, string>} [param=null]
 * @returns {string}
 */

/**
 * @typedef {object} I18nContextValue
 * @property {typeof import("../i18n/i18n")} i18n
 * @property {string} language
 * @property {function} setLanguage
 * @property {I18nGetFunction} get
 */

/** @type {import("react").Context<I18nContextValue | null>} */
export const I18nContext = createContext(null);


export default function I18nContextProvider({ children }) {
    const [language, setLanguage] = useState(storage.language.get());

    function setLanguageWrapper(lan) {
        storage.language.set(lan);
        setLanguage(lan);
    }

    /**
     * Get translate of the given key
     * @param {string} key 
     * @param {string} forceLan 
     * @param {Object.<string, string>} param 
     * @returns {string}
     */
    function getTranslateWrapper(key, forceLan = null, param = null) {
        if (forceLan === null) {
            forceLan = language;
        }
        return i18n.get(key, forceLan, param);
    }

    const value = {
        i18n,
        language,
        setLanguage: setLanguageWrapper,
        get: getTranslateWrapper
    };

    return (
        <I18nContext value={value}>
            {children}
        </I18nContext>
    )
}