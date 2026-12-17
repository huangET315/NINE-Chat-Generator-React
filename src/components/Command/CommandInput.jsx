import ReactCodeMirror from "@uiw/react-codemirror";
import { useState, useCallback } from "react";
import { okaidia } from "@uiw/codemirror-theme-okaidia";
import { commandLanguage, commandHighlight } from "./LanguageDefine";
import { IDBContext } from "../../contexts/IDBContextProvider";
import { useContext, useEffect } from "react";

export default function CommandInput({}) {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const [value, setValue] = useState(idbCon.idbData.Code);
    useEffect(() => {
        setValue(idbCon.idbData.Code);
    }, [idbCon.idbData.Code]);

    // Debounce
    useEffect(() => {
        const timer = setTimeout(() => {
            idb.Code.set(value);
            idbCon.updateData();
        }, 500);

        return () => clearTimeout(timer);
    }, [value]);

    const onChange = useCallback((value, viewUpdate) => {
        setValue(value);
    }, [])

    return (
        <ReactCodeMirror
            value={value}
            onChange={onChange}
            height="100%"
            maxHeight="400px"
            width="100%"
            maxWidth="500px"
            className="command-input"
            theme={okaidia}
            extensions={[commandLanguage, commandHighlight]}
        />
    )
}