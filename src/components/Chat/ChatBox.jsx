import { useContext, useEffect } from "react";
import { IDBContext } from "../../contexts/IDBContextProvider";
import { I18nContext } from "../../contexts/I18nContextProvider";
import avatarPlaceholder from "../../assets/avatarPlaceholder.png"
import emotePlaceholder from "../../assets/emotePlaceholder.png"

export default function ChatBox({ messages, pov, ref }) {
    const idbCon = useContext(IDBContext);
    const data = idbCon.idbData;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    let messageGroupCount = 0;

    useEffect(() => {
        messageGroupCount = 0;
    }, [messages]);

    function animationWrap(ele, key) {
        return (
            <div className="animationWrapper" key={`wrapper${key}`}>
                {ele}
            </div>
        )
    }

    function getSpeaker(speakerID) {
        for (let s of data.Speakers) {
            if (s.id === speakerID) {
                return {
                    name: s.name,
                    avatar: s.avatar ? URL.createObjectURL(s.avatar) : avatarPlaceholder
                }
            }
        }
    }

    function getEmote(emoteID) {
        for (let e of data.Emotes) {
            if (e.id === emoteID) {
                return e.emote ? URL.createObjectURL(e.emote) : emotePlaceholder;
            }
        }
    }

    const display = [];

    let previousSpeaker = null;
    let currentBubbles = [];

    function resetSpeaker() {
        if (previousSpeaker !== null) {
            let speaker = getSpeaker(previousSpeaker);

            if (previousSpeaker === pov) {
                display.push(animationWrap((
                    <div className="message pov" key={`messageGroup${messageGroupCount++}`}>
                        <div className="container">
                            <div className="username">{speaker.name}</div>
                            {currentBubbles}
                        </div>
                        <img className="avatar" src={speaker.avatar}/>
                    </div>
                ), `messageGroup${messageGroupCount++}`));
            } else {
                display.push(animationWrap((
                    <div className="message" key={`messageGroup${messageGroupCount++}`}>
                        <img className="avatar" src={speaker.avatar}/>
                        <div className="container">
                            <div className="username">{speaker.name}</div>
                            {currentBubbles}
                        </div>
                    </div>
                ), `messageGroup${messageGroupCount++}`));
            }  
        }

        previousSpeaker = null;
        currentBubbles = [];
    }

    function addToDisplay(index, m) {
        if (m.type === "message") {
            if (previousSpeaker !== m.speakerID) {
                resetSpeaker();
            }
            previousSpeaker = m.speakerID;

            currentBubbles.push(animationWrap((<div className="bubble" key={index}>{m.content}</div>), `bubble${index}`));

        } else if (m.type === "emote") {
            if (previousSpeaker !== m.speakerID) {
                resetSpeaker();
            }
            previousSpeaker = m.speakerID;

            currentBubbles.push(animationWrap((<img className="emote" key={index} src={getEmote(m.emoteID)}></img>), `emote${index}`));

        } else if (m.type === "system") {
            resetSpeaker();
            display.push(animationWrap((<div className="system-message" key={index}>{m.content}</div>), `system${index}`));

        } else if (m.type === "end") {
            resetSpeaker();
            display.push(animationWrap((
                <div className="end-wrapper" key={index}>
                    <div className="end-line left"/>
                    <div className="end-text">{get("Chat.end")}</div>
                    <div className="end-line right"/>
                </div>
            ), `end`));
        }
    }

    for (let i = 0; i < messages.length; i++) {
        addToDisplay(i, messages[i]);
    }

    resetSpeaker();

    return (
        <div className="chat-box" ref={ref}>
            {display}
        </div>
    )
}