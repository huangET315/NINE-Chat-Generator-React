export default function CommandListItem({ command, openHelper }) {
    return (
        <div className="command-list-item" onClick={() => openHelper(command)}>
            <div className="command-name">{command.name}</div>
        </div>
    )
}