import { useContext, useEffect, useState } from "react";
import { I18nContext } from "../../contexts/I18nContextProvider";
import { IDBContext } from "../../contexts/IDBContextProvider";

export default function TitleOption() {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const [title, setTitle] = useState(idbCon.idbData.Title.title);
    const [sub, setSub] = useState(idbCon.idbData.Title.sub)

    useEffect(() => {
        setTitle(idbCon.idbData.Title.title);
    }, [idbCon.idbData.Title.title]);

    useEffect(() => {
        setSub(idbCon.idbData.Title.sub);
    }, [idbCon.idbData.Title.sub]);

    return (
        <>
            <h4>{get("Setting.title.header")}</h4>
            <div className="setting-title-container">
                <label className="setting-title">
                    {get("Setting.title.title")}
                    <input 
                        type={"text"} 
                        value={title} 
                        onChange={(e) => {
                            setTitle(e.target.value);
                        }}
                        onBlur={() => {
                            idb.Title.title.set(title).then(() => {
                                idbCon.updateData();
                            })
                        }}
                    />
                </label>

                <br/>

                <label className="setting-sub">
                    {get("Setting.title.sub")}
                    <input 
                        type={"text"} 
                        value={sub} 
                        onChange={(e) => {
                            setSub(e.target.value);
                        }}
                        onBlur={() => {
                            idb.Title.sub.set(sub).then(() => {
                                idbCon.updateData();
                            })
                        }}
                    />
                </label>
            </div>
        </>
    )
}