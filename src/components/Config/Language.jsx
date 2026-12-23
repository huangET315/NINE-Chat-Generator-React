import { I18nContext } from "../../contexts/I18nContextProvider";
import { useContext } from "react";
import globe from "../../assets/svg/globe.svg"

export default function Language() {
    const i18nCon = useContext(I18nContext);
    const i18n = i18nCon.i18n;
    const get = i18nCon.get;

    const options = [];
    for (let l of Object.keys(i18n.Languages)) {
        let str = get(`LanguageNames.${l}`);
        if (l !== i18nCon.language) {
            str += ` (${get(`LanguageNames.${l}`, l)})`
        }
        
        options.push(
            <option value={l} key={l}>
                {str}
            </option>
        )
    }

    function languageOnChange(e) {
        i18nCon.setLanguage(e.target.value);
    }


    return (
        <>
            <tr>
                <td colSpan={2} className="config-header">
                    {get("Config.language.header")}
                </td>
            </tr>
            <tr className="half underline">
                <td>
                    <img className="svgIcon" src={globe} /> {get("Config.language.language")}
                </td>
                <td>
                    <label>
                        <select onChange={languageOnChange} value={i18nCon.language}>
                            {options}
                        </select>
                    </label>
                </td>
            </tr>
        </>
    )
}