import { I18nContext } from "../../../contexts/I18nContextProvider";
import { IDBContext } from "../../../contexts/IDBContextProvider";
import { useContext } from "react";
import * as helper from "../../../helper"
import avatarPlaceholder from "../../../assets/avatarPlaceholder.png"
import CopyButton from "../../CopyButton";

export default function SpeakerItem({ speaker, index, setIsFormOpen, setSelectedSpeaker }) {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const i18n = i18nCon.i18n;

    const avatarSrc = speaker.avatar ? URL.createObjectURL(speaker.avatar) : avatarPlaceholder;

    function onClickEdit() {
        setSelectedSpeaker({...speaker, index});
        setIsFormOpen(true);
    }

    function onClickDelete() {
        const data = idbCon.idbData.Speakers;
        data.splice(index, 1);

        idb.Speakers.set(data).then(() => {
            idbCon.updateData();
        });
    }

    /**
     * 
     * @param {boolean} up true if move up, false to move down
     */
    function onClickMove(up) {
        const target = up ? index - 1 : index + 1;

        const data = idbCon.idbData.Speakers;
        helper.moveElement(data, index, target);

        idb.Speakers.set(data).then(() => {
            idbCon.updateData();
        });
    }

    return (
        <tr>
        <td>
            {speaker.id}
            <br/>
            <CopyButton value={speaker.id} />
        </td>
        <td>
            {speaker.name}
        </td>
        <td>
            <img src={avatarSrc} className="avatar" />
        </td>
        <td>
            <button onClick={onClickEdit}>
                Edit
            </button>
            <button onClick={onClickDelete}>
                Delete
            </button>
            <button 
                onClick={() => {onClickMove(true)}}
                disabled={index === 0}
            >
                Move Up
            </button>
            <button 
                onClick={() => {onClickMove(false)}}
                disabled={index >= idbCon.idbData.Speakers.length - 1}
            >
                Move Down
            </button>
        </td>
    </tr>
    )
}