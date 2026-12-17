import CommandInput from './CommandInput'
import CommandList from './CommandList/CommandList'
import "./index.css"

export default function Command() {
    return (
        <div className="command-container">
            <CommandList />
            <CommandInput />
        </div>
    )
}