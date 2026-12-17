import avatarPlaceholder from "../../../assets/avatarPlaceholder.png"
import ReactModal from "react-modal";
import { useEffect, useState, useContext, useRef } from "react";
import { I18nContext } from "../../../contexts/I18nContextProvider";
import { IDBContext } from "../../../contexts/IDBContextProvider";

ReactModal.setAppElement("#root")

/** 
 * @typedef {Object} Speaker
 * @property {string} id
 * @property {string} name
 * @property {Blob} avatar
 * @property {number | null} index
 */

/**
 * 
 * @param {Object} props
 * @param {Speaker | null} props.currentSpeaker
 * @param {boolean} isOpen
 * @param {function} setIsOpen
 * @returns 
 */
export default function SpeakerForm({ currentSpeaker = null, isOpen, setIsOpen }) {
    const idbCon = useContext(IDBContext);
    const idb = idbCon.idb;

    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const isEdit = currentSpeaker !== null;

    const idInputRef = useRef(null);

    const [form, setForm] = useState({
        id: "",
        name: "",
        avatar: null
    });

    const avatarSrc = form.avatar ? URL.createObjectURL(form.avatar) : avatarPlaceholder;

    useEffect(() => {
        if (currentSpeaker) {
            setForm({
                id: currentSpeaker.id,
                name: currentSpeaker.name,
                avatar: currentSpeaker.avatar
            });
        } else {
            setForm({
                id: "",
                name: "",
                avatar: null
            });
        }
    }, [currentSpeaker]);

    
    function verifyInput() {
        let dupIDIndex = -1;
        
        for (let i = 0; i < idbCon.idbData.Speakers.length; i++) {
            const s = idbCon.idbData.Speakers[i];
            if (s.id === form.id) {
                dupIDIndex = i;
            }
        }

        if (dupIDIndex === -1) {return true}
        if (isEdit && dupIDIndex === currentSpeaker.index) {return true}
        
        idInputRef.current.setCustomValidity(
            get("Setting.speaker.form.idDupError")
        );
        idInputRef.current.reportValidity();
        return false;
    }

    function onSubmit(e) {
        e.preventDefault();

        if (!verifyInput()) return;

        if (isEdit) {
            const data = idbCon.idbData.Speakers;
            data[currentSpeaker.index] = form;

            idb.Speakers.set(data).then(() => {
                idbCon.updateData();
            })
            setIsOpen(false);
            return;
        }

        idb.Speakers.push(form).then(() => {
            idbCon.updateData();
        });

        setForm({
            id: "",
            name: "",
            avatar: null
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
                                {get("Setting.speaker.form.id")}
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
                                {get("Setting.speaker.form.name")}
                            </td>
                            <td>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => {
                                        setForm({
                                            ...form,
                                            name: e.target.value
                                        })
                                    }}
                                />
                            </td>
                        </tr>
                        <tr>
                            <td>
                                {get("Setting.speaker.form.avatar")}
                            </td>
                            <td>
                                <img src={avatarSrc} className="avatar" />
                                <input
                                    type="file"
                                    onChange={(e) => {
                                        setForm({
                                            ...form,
                                            avatar: e.target.files[0]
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