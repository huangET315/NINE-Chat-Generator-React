import { I18nContext } from "../../../contexts/I18nContextProvider";
import { IDBContext } from "../../../contexts/IDBContextProvider";
import { useContext } from "react";
import emotePlaceholder from "../../../assets/emotePlaceholder.png"
import CopyButton from "../../CopyButton";

export default function EmoteItem({ emote, index, setIsFormOpen, setSelectedEmote }) {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const i18n = i18nCon.i18n;

    const emoteSrc = emote.emote ? URL.createObjectURL(emote.emote) : emotePlaceholder;

    function onClickEdit() {
        setSelectedEmote({...emote, index});
        setIsFormOpen(true);
    }

    function onClickDelete() {
        const data = idbCon.idbData.Emotes;
        data.splice(index, 1);

        idb.Emotes.set(data).then(() => {
            idbCon.updateData();
        });
    }

    return (
        <tr>
        <td>
            {emote.id}
            <br/>
            <CopyButton value={emote.id} />
        </td>
        <td>
            <img src={emoteSrc} className="emote" />
        </td>
        <td>
            <button onClick={onClickEdit}>
                Edit
            </button>
            <button onClick={onClickDelete}>
                Delete
            </button>
        </td>
    </tr>
    )
}