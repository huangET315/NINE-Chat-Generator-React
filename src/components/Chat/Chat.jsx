import ChatBanner from "./ChatBanner"
import ChatBox from "./ChatBox"
import ChatTyping from "./ChatTyping"
import "./index.css"
import "./animation.css"
import { ChatControllerContext } from "../../contexts/ChatControllerContextProvider"
import { useContext, useSyncExternalStore, useRef, useEffect } from "react"
import { ChatAnimator } from "../../ChatAnimator"

const animator = new ChatAnimator();

export default function Chat({ fontSize }) {
    const ccCon = useContext(ChatControllerContext);
    const cc = ccCon.chatController;

    const animatorState = useSyncExternalStore(animator.subscribe, animator.getSnapshot);

    const chatBoxRef = useRef(null);

    useEffect(() => {
        const container = chatBoxRef.current;

        console.log(1);

        if (!container) return;

        container.scrollTo({
            top: container.scrollHeight,
            behavior: "smooth"
        });
    }, [animatorState.messages]);

    cc.registerRendererAPI(animator);

    return (
        <div className="chat" style={{fontSize: `${fontSize}%`}}>
            <ChatBanner/>
            <ChatBox ref={chatBoxRef} messages={animatorState.messages} pov={animatorState.pov}/>
            <ChatTyping typers={animatorState.typers}/>
        </div>
    )
}