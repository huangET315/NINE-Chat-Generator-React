import { useContext, useEffect, useState } from "react";
import { I18nContext } from "../../contexts/I18nContextProvider";
import { IDBContext } from "../../contexts/IDBContextProvider";
import * as helper from "./../../helper"

/**
 * 
 * @param {number} byte 
 * @returns {number}
 */
function byteToMiB(byte) {
    return helper.round(byte/1048576, 2);
}

export default function Storage() {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const [quota, setQuota] = useState({
        total: 0,
        used: 0,
        remain: 0,
        usedPercentage: 0
    });

    useEffect(() => {
        idb.getStorageSize().then((result) => {
            setQuota(result)
        });
    }, []);

    return (
        <>
            <tr>
                <td colSpan={2} className="config-header">
                    {get("Config.storage.header")}
                </td>
            </tr>
            <tr>
                <td colSpan={2}>
                    {get("Config.storage.quota", null, {
                        used: byteToMiB(quota.used),
                        total: byteToMiB(quota.total),
                        usedPercentage: helper.round(quota.usedPercentage*100, 2),
                        remain: byteToMiB(quota.remain)
                    })}
                </td>
            </tr>
            <tr>
                <td colSpan={2} className="center">
                    <button onClick={idb.clearAll}>
                        {get("Config.storage.clear")}
                    </button>
                </td>
            </tr>
        </>
    )
}