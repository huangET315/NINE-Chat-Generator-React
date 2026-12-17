import { useContext, useSyncExternalStore } from "react";
import { I18nContext } from "../../contexts/I18nContextProvider";
import { IDBContext } from "../../contexts/IDBContextProvider";
import Config from "../Config/Config";
import Setting from "./Setting";
import { ChatControllerContext } from "../../contexts/ChatControllerContextProvider";


/**
 * 
 * @param {object} props
 * @param {function} props.updateData
 * 
 * @param {object} props.fontSize
 * @param {string} props.fontSize.fontSize
 * @param {function} props.fontSize.setFontSize
 * 
 * @returns 
 */
export default function ControlButtonGroup({ fontSize }) {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const ccCon = useContext(ChatControllerContext);
    const cc = ccCon.chatController;
    const ccState = useSyncExternalStore(cc.subscribeState, cc.getStateSnapshot);

    function getPlayButton() {
        if (!ccState.isPlaying) {
            return (
                <button
                    onClick={() => cc.play(idbCon.idbData)}
                >
                    {get("ControlButtons.play")}
                </button>
            );
        }
        if (ccState.isPausing) {
            return (
                <button
                    onClick={cc.unPause}
                >
                    {get("ControlButtons.resume")}
                </button>
            );
        } 
        return (
            <button
                onClick={cc.pause}
            >
                {get("ControlButtons.pause")}
            </button>
        );
    }

    return (
        <div className="control-button-group">
            <h4>{get("ControlButtons.header")}</h4>
            
            {getPlayButton()}

            <button
                disabled={!ccState.isPlaying}
                onClick={cc.stop}
            >
                {get("ControlButtons.stop")}
            </button>

            <br/>

            <button
                onClick={idb.exportAsFile}
            >
                {get("ControlButtons.export")}
            </button>

            <button
                onClick={idb.importFromFile}
            >
                {get("ControlButtons.import")}
            </button>

            <button
                onClick={idbCon.updateData}
            >
                {get("ControlButtons.update")}
            </button>

            <Config/>

            <button
                onClick={() => {window.open('https://github.com/huangET315/NINE-Chat-Generator-React/tree/master')}}
            >
                {get("ControlButtons.github")}
            </button>

            <br/>

            <label>
                {get("ControlButtons.fontSize")}
                <input 
                    type={"number"} 
                    value={fontSize.fontSize} 
                    onChange={(e) => fontSize.setFontSize(e.target.value)} 
                    className="control-button-font-size"
                />
                %
            </label>

            <hr/>

            <Setting/>
        </div>
    )
}