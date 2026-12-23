import * as storage from "./localStorage"
import * as i18n from "./i18n/i18n"
import { parseCommands } from "./CommandParser";

async function get(key, param = null) {
    return i18n.get(key, (await storage.language.get()), param);
}

async function diagnosis(err) {
    if (err.description === undefined) {
        return await get("CommandError.diagnosis.fail");
    }

    let errorType;

    if (err instanceof RangeError) {
        errorType = "range";
    } else if (err instanceof TypeError) {
        errorType = "type";
    } else if (err instanceof SyntaxError) {
        errorType = "syntax";
    }

    return await get(`CommandError.diagnosis.${errorType}.${err.description}`, err.additionalInfo);
}


/**
 * 
 * @param {Error} err 
 */
async function alertParseError(err) {
    alert(await get("CommandError.parser.general", {
        lineNum: err.lineNum,
        diagnosis: await diagnosis(err),
        err: `\n${String(err)}\n${err.description}`
    }));
    console.log(err);
    console.log(err.description);
}


export class ChatController {
    constructor() {
        this.commandQueue = [];
        this.commandIndex = -1;

        this.isPlaying = false;
        this.isPausing = false;

        this.waitRemain = 0;
        this.jumpToTarget = -1;

        this.rendererAPI = null;

        this.tickInterval = 50; // in MS
        this.timer = null;

        this.previousTime = performance.now();

        this.listeners = [];
        this.updateStateSnapshot();
    }

    updateStateSnapshot = () => {
        this.stateSnapshot = {
            isPlaying: this.isPlaying,
            isPausing: this.isPausing
        }
    }

    // arrow function automatically bind this, so even if its called from outside, this will still be this class instance
    subscribeState = (listener) => {
        this.listeners = [...this.listeners, listener];
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    getStateSnapshot = () => {
        return this.stateSnapshot
    }

    emitStateChange = () => {
        this.updateStateSnapshot();

        for (let listener of this.listeners) {
            listener();
        }
    }


    registerRendererAPI = (api) => {
        this.rendererAPI = api;

        // return this cleanup function to let useEffect in renderer call
        return () => {
            rendererAPI = null;
        }
    }

    startTicking = () => {
        if (this.timer !== null) {return}

        this.timer = setInterval(() => {
            this.tick();
        }, this.tickInterval);
    }

    stopTicking() {
        clearInterval(this.timer);
        this.timer = null;
    }

    /**
     * 
     * @param {import("./contexts/IDBContextProvider").idbData} idbData 
     * @returns 
     */
    play = (idbData) => {
        let commands;
        let jumpTo = null;

        try {
            commands = parseCommands(idbData);
        } catch (e) {
            alertParseError(e);
            return;
        }

        this.rendererAPI.reset();

        if (commands.length <= 0) {return}

        for (let i = 0; i < commands.length; i++) {
            const command = commands[i];
            if (command.name === "jumpTo") {
                jumpTo = i;
            }
            if (command.name === "speak") {
                if (command.parameters[2] <= 0) {
                    commands.splice(i, 1, 
                        {name: "_sendMessage", parameters: [command.parameters[0], command.parameters[1]]}
                    )
                } else {
                    commands.splice(i, 1, 
                        {name: "startTyping", parameters: [command.parameters[0]]},
                        {name: "wait", parameters: [command.parameters[2]]},
                        {name: "stopTyping", parameters: [command.parameters[0]]},
                        {name: "_sendMessage", parameters: [command.parameters[0], command.parameters[1]]}
                    )
                }
            }
        }

        this.commandQueue = [...commands];
        this.commandIndex = -1;

        this.isPlaying = true;
        this.isPausing = false;

        this.waitRemain = 0;
        this.jumpToTarget = jumpTo;

        this.previousTime = performance.now();

        this.startTicking();
        this.emitStateChange();
    }

    pause = () => {
        this.isPausing = true;
        this.emitStateChange();
    }

    unPause = () => {
        this.isPausing = false;
        this.emitStateChange();
    }

    stop = () => {
        this.isPlaying = false;
        this.isPausing = false;

        this.stopTicking();
        this.emitStateChange();
    }

    tick = () => {
        if (this.isPausing) {
            this.previousTime = performance.now();
            return;
        }

        // if is waiting
        if (this.waitRemain > 0) {
            let now = performance.now();
            this.waitRemain -= now - this.previousTime;
            this.previousTime = now;
            return;
        }

        this.commandIndex ++;

        // if reached the end, force set a 2 second wait
        if (this.commandIndex === this.commandQueue.length) {
            this.waitRemain = 2000;
            return;
        }

        // current index surpassed the queue, means the previous set 2 seconds were passed
        if (this.commandIndex > this.commandQueue.length) {
            this.rendererAPI.end();
            this.stop();
            return;
        }

        // otherwise, read the current command and proceed
        const command = this.commandQueue[this.commandIndex];

        this.waitRemain = this.rendererAPI[command.name](command.parameters);
        if (this.commandIndex === this.jumpToTarget) {
            this.pause();
        } else if (this.commandIndex < this.jumpToTarget) {
            this.waitRemain = 0;
        }
    }
}