import data from '../../../assets/commandList.json'
import CommandListHelper from './CommandListHelper'
import CommandListItem from './CommandListItem'
import { useState, useContext } from 'react'
import { I18nContext } from "../../../contexts/I18nContextProvider";

export default function CommandList({  }) {
    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    const [helperOpen, setHelperOpen] = useState(false);
    const [helperCommand, setHelperCommand] = useState(null);
    const [collapse, setCollapse] = useState(false);

    function openHelper(command) {
        setHelperCommand(command);
        setHelperOpen(true);
    }

    function switchCollapse() {
        setCollapse(!collapse);
    }

    const commandCategories = {};
    for (let category of data.Categories) {
        commandCategories[category] = [];
    }

    for (let commandName of Object.keys(data.Commands)) {
        const command = {
            ...data.Commands[commandName],
            name: commandName
        };

        commandCategories[command.category].push((
            <CommandListItem
                key={commandName}
                command={command}
                openHelper={() => openHelper(command)}
            />
        ));
    }

    const ele = [];

    for (let category of Object.keys(commandCategories)) {
        const list = commandCategories[category];
        ele.push((
            <h3 key={`category-${category}`}>{get(`CommandCategories.${category}`)}</h3>
        ))
        ele.push(...list);
    }

    return (
        <>
            <div className="command-list">
                <h2 onClick={switchCollapse}>{collapse ? "▶" : "◀"}</h2>

                <div 
                    className={collapse ? "command-list-content collapse" : "command-list-content"}
                >
                    {ele}
                </div>
            </div>

            <CommandListHelper
                command={helperCommand}
                isOpen={helperOpen}
                setIsOpen={setHelperOpen}
            />
        </>
    )
}