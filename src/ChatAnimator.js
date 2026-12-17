export class ChatAnimator {
    constructor() {
        this.messages = [];
        this.typers = new Set();
        this.pov = null;

        this.listeners = [];
        this.updateSnapshot();
    }
    
    updateSnapshot = () => {
        this.snapshot = {
            messages: this.messages,
            typers: Array.from(this.typers),
            pov: this.pov
        };
    }

    subscribe = (listener) => {
        this.listeners = [...this.listeners, listener];
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    getSnapshot = () => {
        return this.snapshot;
    }

    emitChange = () => {
        this.updateSnapshot();

        for (let listener of this.listeners) {
            listener();
        }
    }

    reset = () => {
        this.messages = [];
        this.typers = new Set();
        this.pov = null;

        this.emitChange();
    }

    _addMessage = (type, param) => {
        this.messages = [...this.messages, {
            type,
            ...param
        }]

        this.emitChange();
    }

    _sendMessage = (param) => {
        this._addMessage("message", {
            speakerID: param[0],
            content: param[1]
        })
        return 0;
    }

    emote = (param) => {
        this._addMessage("emote", {
            speakerID: param[0],
            emoteID: param[1]
        })
        return 0;
    }

    system = (param) => {
        this._addMessage("system", {
            content: param[0]
        })
        return 0;
    }

    wait = (param) => {
        return param[0] * 1000;
    }

    setPOV = (param) => {
        this.pov = param[0];

        this.emitChange();
        return 0;
    }

    startTyping = (param) => {
        this.typers.add(param[0]);

        this.emitChange();
        return 0;
    }

    stopTyping = (param) => {
        this.typers.delete(param[0]);

        this.emitChange();
        return 0;
    }

    jumpTo = (param) => {
        return 0;
    }

    end = () => {
        this._addMessage("end", {});
    }
}