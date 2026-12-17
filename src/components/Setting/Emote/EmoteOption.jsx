import { useContext, useState, useEffect } from "react";
import { I18nContext } from "../../../contexts/I18nContextProvider";
import { IDBContext } from "../../../contexts/IDBContextProvider";
import EmoteForm from "./EmoteForm";
import EmoteItem from "./EmoteItem";

export default function EmoteOption() {
    const idbCon = useContext(IDBContext);

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const [emotes, setEmotes] = useState(idbCon.idbData.Emotes);
    useEffect(() => {
        setEmotes(idbCon.idbData.Emotes);
    }, [idbCon.idbData.Emotes]);

    const [isFormOpem, setIsFormOpen] = useState(false);
    const [selectedEmote, setSelectedEmote] = useState(null);

    const emoteList = [];
    for (let i = 0; i < emotes.length; i++) {
        const e = emotes[i];

        emoteList.push(
            <EmoteItem 
                key={i} 
                emote={e}
                index={i}
                setIsFormOpen={setIsFormOpen}
                setSelectedEmote={setSelectedEmote}
            />
        )
    }

    return (
        <>
            <hr/>
            <h4>{get("Setting.emote.header")}</h4>

            <button onClick={() => {
                setSelectedEmote(null);
                setIsFormOpen(true);
            }}>
                {get("Setting.emote.add")}
            </button>

            <div className="setting-container">
                <div className="setting-table-container">
                    <table className="setting-table">
                        <tbody>
                            <tr>
                                <th>{get("Setting.emote.table.header.id")}</th>
                                <th>{get("Setting.emote.table.header.emote")}</th>
                                <th>{get("Setting.emote.table.header.options")}</th>
                            </tr>
                            {emoteList}
                        </tbody>
                    </table>
                    <EmoteForm
                        currentEmote={selectedEmote}
                        isOpen={isFormOpem}
                        setIsOpen={setIsFormOpen}
                    />
                </div>
            </div>
        </>
    )
}