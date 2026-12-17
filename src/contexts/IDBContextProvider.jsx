import { createContext, useState, useEffect } from "react"
import * as idb from '../idb'


/** 
 * @typedef {Object} Speaker
 * @property {string} id
 * @property {string} name
 * @property {Blob} avatar
 * 
 */

/**
 * @typedef {Object} Emote
 * @property {string} id
 * @property {Blob} emote
 */

/**
 * @typedef {object} idbData
 * 
 * @property {object} Title
 * @property {string} Title.title
 * @property {string} Title.sub
 * 
 * @property {string} Code
 * 
 * @property {Array.<Speaker>} Speakers
 * 
 * @property {Array.<Emote>} Emotes
 */

/**
 * @typedef {object} IDBContextValue
 * @property {typeof import("../idb")} idb
 * @property {idbData} idbData
 * @property {function} updateData
 */

/** @type {import("react").Context<IDBContextValue | null>} */
export const IDBContext = createContext(null);


export default function IDBContextProvider({ children }) {
    const [idbData, setIDBData] = useState({
        Title: {
            title: "",
            sub: "",
        },
        Code: "",
        Speakers: [],
        Emotes: []
    });


    async function updateData() {
        setIDBData(await idb.getAll());
    }

    useEffect(() => {
        updateData()
    }, [])

    const value = {
        idb,
        idbData,
        updateData
    };

    return (
        <IDBContext value={value}>
            {children}
        </IDBContext>
    )
}