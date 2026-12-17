import { useContext, useState, useEffect } from "react";
import { I18nContext } from "../../../contexts/I18nContextProvider";
import { IDBContext } from "../../../contexts/IDBContextProvider";
import SpeakerForm from "./SpeakerForm";
import SpeakerItem from "./SpeakerItem";

export default function SpeakerOption() {
    const idbCon = useContext(IDBContext);

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const [speakers, setSpeakers] = useState(idbCon.idbData.Speakers);
    useEffect(() => {
        setSpeakers(idbCon.idbData.Speakers);
    }, [idbCon.idbData.Speakers]);

    const [isFormOpem, setIsFormOpen] = useState(false);
    const [selectedSpeaker, setSelectedSpeaker] = useState(null);

    const speakerList = [];
    for (let i = 0; i < speakers.length; i++) {
        const s = speakers[i];

        speakerList.push(
            <SpeakerItem 
                key={i} 
                speaker={s}
                index={i}
                setIsFormOpen={setIsFormOpen}
                setSelectedSpeaker={setSelectedSpeaker}
            />
        )
    }

    return (
        <>
            <hr/>
            <h4>{get("Setting.speaker.header")}</h4>

            <button onClick={() => {
                setSelectedSpeaker(null);
                setIsFormOpen(true);
            }}>
                {get("Setting.speaker.add")}
            </button>

            <div className="setting-container">
                <div className="setting-table-container">
                    <table className="setting-table">
                        <tbody>
                            <tr>
                                <th>{get("Setting.speaker.table.header.id")}</th>
                                <th>{get("Setting.speaker.table.header.name")}</th>
                                <th>{get("Setting.speaker.table.header.avatar")}</th>
                                <th>{get("Setting.speaker.table.header.options")}</th>
                            </tr>
                            {speakerList}
                        </tbody>
                    </table>
                    <SpeakerForm
                        currentSpeaker={selectedSpeaker}
                        isOpen={isFormOpem}
                        setIsOpen={setIsFormOpen}
                    />
                </div>
            </div>
        </>
    )
}