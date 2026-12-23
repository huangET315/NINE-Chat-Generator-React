import { useState, useContext } from "react";
import { I18nContext } from "../contexts/I18nContextProvider";

export default function CopyButton({ value }) {
    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const [textKey, setTextKey] = useState("CopyButton.text");
    const [color, setColor] = useState("--regular-border-color");

    const timeouts = [];

    function reset() {
        setTextKey("CopyButton.text");
        setColor("--regular-border-color");
    }

    function onComplete() {
        setTextKey("CopyButton.complete");
        setColor("--complete-border-color");

        setTimeout(reset, 3000);
    }

    function onFail() {
        setTextKey("CopyButton.fail");
        setColor("--fail-border-color");

        setTimeout(reset, 3000);
    }

    async function onClick() {
        for (let timeout of timeouts) {
            clearTimeout(timeout);
        }
        
        try {
            await navigator.clipboard.writeText(value);
            onComplete();
        } catch (err) {
            onFail();
        }
    }

    return (
        <button 
            style={{
                border: `1px solid var(${color})`
            }}
            type="button"
            onClick={onClick}
            className="copy-button"
        >
            {get(textKey)}
        </button>
    )
}