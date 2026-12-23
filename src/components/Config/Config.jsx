import { useContext, useState } from "react";
import { I18nContext } from "../../contexts/I18nContextProvider";
import ReactModal from "react-modal";

import "./index.css"

import Language from "./Language";
import Storage from "./Storage";

import gear from "../../assets/svg/gear.svg"

ReactModal.setAppElement("#root")


export default function Config() {
    const [isOpen, setIsOpen] = useState(false);

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    return (
        <>
            <button onClick={() => {setIsOpen(true)}}>
                <img className="svgIcon" src={gear} role="img"/> {get("Config.button")}
            </button>

            <ReactModal 
                isOpen={isOpen} 
                onRequestClose={() => {setIsOpen(false)}}
                overlayClassName="modal-overlay"
                className="modal"
            >
                <table>
                    <tbody>
                        <Language />
                        <Storage />
                    </tbody>
                </table>
            </ReactModal>
        </>
    )
}