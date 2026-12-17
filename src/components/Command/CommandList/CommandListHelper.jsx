import ReactModal from 'react-modal'

import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm'

import { I18nContext } from "../../../contexts/I18nContextProvider";

import { useContext } from "react";

ReactModal.setAppElement('#root')

/**
 * @typedef {Object} Command
 * @property {string} name
 * @property {string} category
 * @property {string} description
 * 
 * @property {Object} parameters
 * @property {string} parameters.type
 * @property {string} parameters.description
 * @property {any} parameters.example
 * 
 * @property {string} notes
 */


/** 
 * @param {Object} props 
 * @param {Command} props.command
 * @param {boolean} props.isOpen
 * @param {function} props.setIsOpen
 * @returns 
 */
export default function CommandListHelper({ command, isOpen, setIsOpen }) {
    const i18nCon = useContext(I18nContext);
    const get = i18nCon.get;

    let markdown = "";

    if (command) {
        const syntax = `${command.name}(${Object.keys(command.parameters).join(', ')})`;
        const example = `${command.name}(${Object.values(command.parameters).map(param => {
            if (param.type === "string") {
                return `"${get(param.example)}"`;
            }

            return param.example;
        }).join(', ')})`;

        markdown = `
## ${command.name}
${get(command.description)}

\`\`\`
${example}
\`\`\`

${
    Object.keys(command.parameters).length > 0 ? `### ${get("CommandHelper.parameters.title")}
\`\`\`
${syntax}
\`\`\`

| ${get("CommandHelper.parameters.table.parameter")} | ${get("CommandHelper.parameters.table.type")} | ${get("CommandHelper.parameters.table.description")} |
|---|---|---|
${Object.entries(command.parameters).map(([paramName, paramInfo]) => (
    `| ${paramName} | ${get(`VariableTypes.${paramInfo.type}.name`)} | ${get(paramInfo.description)} |`
)).join('\n')}
` : ''
}

${
    command.notes ? `### ${get("CommandHelper.notes.title")}
${get(command.notes)}
    ` : ''
}
        `;
    }


    return (
        <ReactModal
            isOpen={isOpen}
            onRequestClose={() => setIsOpen(false)}
            overlayClassName="modal-overlay"
            className="modal commandHelper"
        >
            <div className="command-helper-content">
                <Markdown remarkPlugins={[remarkGfm]}>
                    {markdown}
                </Markdown>
            </div>
        </ReactModal>
    )
}