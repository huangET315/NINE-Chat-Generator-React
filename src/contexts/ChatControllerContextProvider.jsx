import { createContext } from "react";
import { ChatController } from "../ChatController";

/**
 * @typedef {object} ChatControllerContextValue
 * @property {import("../ChatController").ChatController} chatController
 */

/** @type {import("react").Context<ChatControllerContextValue | null>} */
export const ChatControllerContext = createContext(null);

export default function ChatControllerContextProvider({ children }) {
    const value = {
        chatController: new ChatController()
    };

    return (
        <ChatControllerContext value={value}>
            {children}
        </ChatControllerContext>
    )
}