import emotePlaceholder from "../../../assets/emotePlaceholder.png"
import ReactModal from "react-modal";
import { useEffect, useState, useContext, useRef } from "react";
import { I18nContext } from "../../../contexts/I18nContextProvider";
import { IDBContext } from "../../../contexts/IDBContextProvider";

ReactModal.setAppElement("#root")

/** 
 * @typedef {Object} Emote
 * @property {string} id
 * @property {Blob} emote
 */

/**
 * 
 * @param {Object} props
 * @param {Emote | null} props.currentEmote
 * @param {boolean} isOpen
 * @param {function} setIsOpen
 * @returns 
 */
export default function EmoteForm({ currentEmote = null, isOpen, setIsOpen }) {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const isEdit = currentEmote !== null;

    const idInputRef = useRef(null);

    const [form, setForm] = useState({
        id: "",
        name: "",
        emote: null
    });

    const emoteSrc = form.emote ? URL.createObjectURL(form.emote) : emotePlaceholder;

    useEffect(() => {
        if (currentEmote) {
            setForm({
                id: currentEmote.id,
                name: currentEmote.name,
                emote: currentEmote.emote
            });
        } else {
            setForm({
                id: "",
                name: "",
                emote: null
            });
        }
    }, [currentEmote]);

    
    function verifyInput() {
        let dupIDIndex = -1;
        
        for (let i = 0; i < idbCon.idbData.Emotes.length; i++) {
            const s = idbCon.idbData.Emotes[i];
            if (s.id === form.id) {
                dupIDIndex = i;
            }
        }

        if (dupIDIndex === -1) {return true}
        if (isEdit && dupIDIndex === currentEmote.index) {return true}
        
        idInputRef.current.setCustomValidity(
            get("Setting.emote.form.idDupError")
        );
        idInputRef.current.reportValidity();
        return false;
    }

    function onSubmit(e) {
        e.preventDefault();

        if (!verifyInput()) return;

        if (isEdit) {
            const data = idbCon.idbData.Emotes;
            data[currentEmote.index] = form;

            idb.Emotes.set(data).then(() => {
                idbCon.updateData();
            })
            setIsOpen(false);
            return;
        }

        idb.Emotes.push(form).then(() => {
            idbCon.updateData();
        });

        setForm({
            id: "",
            name: "",
            emote: null
        });

        setIsOpen(false);
    }


    return (
        <ReactModal 
            isOpen={isOpen} 
            onRequestClose={() => {setIsOpen(false)}}
            overlayClassName="modal-overlay"
            className="modal"
        >
            <form onSubmit={onSubmit} className="setting-form">
                <table className="setting-form-table">
                    <tbody>
                        <tr>
                            <td>
                                {get("Setting.emote.form.id")}
                            </td>
                            <td>
                                <input
                                    type="text"
                                    value={form.id}
                                    onChange={(e) => {
                                        idInputRef.current.setCustomValidity("");
                                        setForm({
                                            ...form,
                                            id: e.target.value
                                        });
                                    }}
                                    required={true}
                                    ref={idInputRef}
                                />
                            </td>
                        </tr>
                        <tr>
                            <td>
                                {get("Setting.emote.form.emote")}
                            </td>
                            <td>
                                <img src={emoteSrc} className="emote" />
                                <input
                                    type="file"
                                    onChange={(e) => {
                                        setForm({
                                            ...form,
                                            emote: e.target.files[0]
                                        })
                                    }}
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>

                <button type="submit">
                    {get(
                        isEdit ? "Setting.form.editConfirm" : "Setting.form.addConfirm"
                    )}
                </button>

            </form>
        </ReactModal>
    )
}