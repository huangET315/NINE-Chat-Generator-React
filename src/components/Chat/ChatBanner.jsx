import { useContext } from "react"
import { I18nContext } from "../../contexts/I18nContextProvider"
import { IDBContext } from "../../contexts/IDBContextProvider";
import backIcon from "./../../assets/back-icon.png"
import avatarPlaceholder from "../../assets/avatarPlaceholder.png"

export default function ChatBanner({}) {
    const idbCon = useContext(IDBContext);
    const data = idbCon.idbData;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const speakerList = [];
    for (let i = 0; i < 3; i++) {
        let s = data.Speakers[i];
        let src;
        let className = "avatar";

        if (s) {
            src = s.avatar ? URL.createObjectURL(s.avatar) : avatarPlaceholder;
        } else {
            src = null;
            className += " hidden"
        }

        speakerList.push(<img className={className} key={i} src={src}/>);
    }

    const extra = data.Speakers.length - 3;
    let extraText = "";

    if (extra > 0) {
        extraText = `+${extra}`;
    }

    speakerList.push(<div className="extra-count" key={4}>{extraText}</div>);

    return (
        <div className="chat-banner">
            <div className="chat-back"><img src={backIcon} /></div>

            <div className="chat-title-container">
                <div className="chat-title">
                    {data.Title.title || get("Chat.banner.defaultTitle")}
                </div>
                <div className="chat-sub">
                    {data.Title.sub || get("Chat.banner.defaultSub")}
                </div>
            </div>

            <div className="chat-speaker-list">
                {speakerList}
            </div>

        </div>
    )
}