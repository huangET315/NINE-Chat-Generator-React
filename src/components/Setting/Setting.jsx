import TitleOption from "./TitleOption";
import SpeakerOption from "./Speaker/SpeakerOption";
import EmoteOption from "./Emote/EmoteOption"
import "./index.css"

export default function Setting({}) {
    return (
        <div className="setting-container">
            <TitleOption />
            <SpeakerOption />
            <EmoteOption />
        </div>
    )
}