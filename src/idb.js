import { set, get, update, clear } from "idb-keyval"
import * as i18n from "./i18n/i18n"
import * as storage from "./localStorage"
import commandList from "./assets/commandList.json"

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


async function safeSet(key, value) {
    await set(key, value).catch((err) => {
        alert(i18n.get("IDB.safeSet.alert", storage.language.get(), {
            key,
            err
        }));
    })
}

async function safePush(key, value) {
    await update(key, (oldArr) => {
        if (oldArr === undefined) {
            return [value]
        };
        oldArr.push(value);
        return oldArr;
    }).catch((err) => {
        alert(i18n.get("IDB.safePush.alert", storage.language.get(), {
            key,
            err
        }));
    })
}

export class Var {
    constructor(key) {
        this.key = key;
    }

    async set(value) {
        await safeSet(this.key, value);
    }

    async get() {
        return await get(this.key);
    }
}

export class Arr {
    constructor(key) {
        this.key = key;
    }

    async set(value) {
        await safeSet(this.key, value);
    }

    async get() {
        return (await get(this.key)) || [];
    }

    async push(value) {
        await safePush(this.key, value);
    }
}

export const Title = {
    title: new Var("title"),
    sub: new Var("subtitle")
};

export const Speakers = new Arr("speakers");

export const Emotes = new Arr("emotes");

export const Code = new Var("code");

export async function getStorageSize() {
    const quota = await navigator.storage.estimate();
    return {
        total: quota.quota,
        used: quota.usage,
        remain: quota.quota - quota.usage,
        usedPercentage: quota.usage / quota.quota
    };
}

// Source - https://stackoverflow.com/a/61226119
// Posted by AmerllicA, modified by community. See post 'Timeline' for change history
// Retrieved 2026-10-25, License - CC BY-SA 4.0
// In theory it is possible to (await blob.bytes()).toBase64(), however this is a 2025 Baseline feature and might not work with older browser
/**
 * Returned b64 string will have type prefix
 * @param {Blob} blob 
 * @returns {Promise<string>}
 */
async function blobToBase64(blob) {
    const reader = new FileReader();
    reader.readAsDataURL(blob);

    return new Promise(resolve => {
        reader.onloadend = () => {
            resolve(reader.result);
        };
    });
};


// Source - https://stackoverflow.com/a/36183085
// Posted by Endless, modified by community. See post 'Timeline' for change history
// Retrieved 2026-10-25, License - CC BY-SA 4.0
/**
 * Need a b64 string with type prefix
 * @param {string} base64 
 * @returns {Promise<Blob>}
 */
async function base64ToBlob(base64) {
    let res = await fetch(base64);
    return await res.blob();
}


/**
 * Convert the given object to json string, also convert every Blob valye into b64
 * @param {Object} obj 
 */
async function toJson(obj) {
    let newObj = {};

    for (let k of Object.keys(obj)) {
        let val = obj[k];

        if (val instanceof Blob) {
            val = await blobToBase64(val);
        }

        newObj[k] = val;
    }

    return JSON.stringify(newObj);
}

/**
 * Convert the given json string to object, also convert every b64 into Blob
 * @param {string} str 
 */
export async function fromJson(str) {
    let obj = JSON.parse(str);

    for (let k of Object.keys(obj)) {
        let val = obj[k];
        
        if (typeof val === "string" && val.startsWith("data:image/")) {
            obj[k] = await base64ToBlob(val);
        }
    }

    console.log(obj)

    return obj;
}

export async function exportAsFile() {
    const data = {
        Title: {
            title: await Title.title.get(),
            sub: await Title.sub.get()
        },
        Code: await Code.get(),
        CommandVersion: commandList.Version
    };

    let speakers = await Speakers.get();
    let jsonableSpeakers = [];

    for (let s of speakers) {
        jsonableSpeakers.push(await toJson(s));
    }

    let emotes = await Emotes.get();
    let jsonableEmotes = [];

    for(let e of emotes) {
        jsonableEmotes.push(await toJson(e));
    }

    data.Speakers = jsonableSpeakers;
    data.Emotes = jsonableEmotes;

    // Source - https://stackoverflow.com/a/30832210
    // Posted by Kanchu, modified by community. See post 'Timeline' for change history
    // Retrieved 2026-10-25, License - CC BY-SA 3.0
    const file = new Blob([JSON.stringify(data)], {type: "application/json"});
    let a = document.createElement("a");
    let url = URL.createObjectURL(file);
    a.href = url;
    a.download = data.Title.title;
    document.body.appendChild(a);
    a.click();
    setTimeout(function() {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);  
    }, 0); 
}

export async function importFromFile() {
    if (!confirm(i18n.get("IDB.importFromFile.confirm", storage.language.get()))) {
        return
    }

    let i = document.createElement("input");
    i.type = "file";
    i.accept = "application/json";
    document.body.appendChild(i);

    i.addEventListener("change", async () => {
        const file = i.files[0];

        const reader = new FileReader();

        reader.onload = async () => {
            const obj = JSON.parse(reader.result);
            
            await Title.title.set(obj.Title.title);
            await Title.sub.set(obj.Title.sub);
            await Code.set(obj.Code);

            const speakersList = [];
            for (let s of obj.Speakers) {
                speakersList.push(await fromJson(s));
            }
            await Speakers.set(speakersList);

            const emotesList = [];
            for (let e of obj.Emotes) {
                emotesList.push(await fromJson(e));
            }
            await Emotes.set(emotesList);
        }

        reader.readAsText(file);

        document.body.removeChild(i);

        window.location.reload();
    })

    i.click();
}

export async function getAll() {
    return {
        Title: {
            title: await Title.title.get(),
            sub: await Title.sub.get()
        },
        Code: await Code.get(),
        Speakers: await Speakers.get(),
        Emotes: await Emotes.get()
    };
}

export async function clearAll() {
    if (!confirm(i18n.get("IDB.clearAll.confirm", storage.language.get()))) {
        return
    }
    await clear();
    window.location.reload();
}