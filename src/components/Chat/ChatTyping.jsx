import { useContext } from "react";
import typingDot from "../../assets/typing.gif"
import { I18nContext } from "../../contexts/I18nContextProvider";
import { IDBContext } from "../../contexts/IDBContextProvider";

/**
 * 
 * @param {Object} props
 * @param {string[]} props.typers 
 * @returns 
 */
export default function ChatTyping( { typers } ) {
    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const idbCon = useContext(IDBContext);
    const idbData = idbCon.idbData;

    function getSpeakerName(id) {
        for (let s of idbData.Speakers) {
            if (s.id === id) {return s.name}
        }
        return "ID NOT FOUND"
    }

    if (typers === null || typers === undefined) {
        typers = [];
    }

    typers = typers.map((id) => {return getSpeakerName(id)});

    const typerText = typers.join(get("Chat.typing.speakerSeperator"));

    return (
        <div 
            className="chat-typing"
            style={{
                opacity: typers.length === 0 ? 0 : 1
            }}
        >
            <img 
                className="chat-typing-dot" 
                src={typingDot} 
            />
            {get("Chat.typing.text", null, {typer: typerText})}
        </div>
    )
}