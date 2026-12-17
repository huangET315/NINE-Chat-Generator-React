import commandList from "./assets/commandList.json"

const allCommandNames = Object.keys(commandList.Commands)

// must be paired in the same index
const strStartQuotes = ['"', "'", '“', '‘', "«", "‹"];
const strEndQuotes =   ['"', "'", '”', '’', "»", "›"];
let quoteRegexStr = "^[";
new Set([...strStartQuotes, ...strEndQuotes]).forEach((val, _, __) => {
    quoteRegexStr += val;
});
quoteRegexStr += "]"
const quoteRegex = new RegExp(quoteRegexStr);

/** 
 * @typedef {Object} Command
 * @property {string} name
 * @property {Array<any>} parameters
 */

/** This function take the raw command input as string and returned the parsed command list
 * 
 * @param {import("./contexts/IDBContextProvider").idbData} idbData 
 * @returns {Array<Command>}
 */
export function parseCommands(idbData) {
    const result = [];

    // The additional \n is to make sure the comment (//) work on the last line where otherwise it wont find the \n to skip to next line
    let str = idbData.Code.trim() + "\n";
    let current = null;

    const state = {
        currentCommandName: null,
        currentCommandParamsType: [],
        currentCommandParams: [],
        currentCommandParamsIndex: -1,
        canBeParam: false,

        inString: false,
        stringQuoteIndex: -1,
        currentStringContent: "",

        lineCount: 1,

        jumpTo: null
    }

    // consume that amount of character
    function consume(num) {
        str = str.slice(num);
    }

    // match regex, store matched part in current, consume that part
    // return true if matched anything, false otherwise
    function match(reg) {
        current = str.match(reg);
        if (current !== null) {
            current = current[0];
            consume(current.length);
            return true;
        }
        return false;
    }

    // consume and return the next character
    function next() {
        let r = str[0];
        consume(1);
        return r;
    }

    // consume and discard till the next line break (execlude the \n)
    function skipToEnd() {
        str = str.slice(str.indexOf("\n"));
    }

    function throwError(constructure, description, additionalInfo = null) {
        if (additionalInfo === null) {additionalInfo = {}}

        let err = constructure();
        err.lineNum = state.lineCount;
        err.description = description;
        err.additionalInfo = additionalInfo;
        
        throw err;
    }

    function stringStartQuoteCheck(quote) {
        if (!state.canBeParam) {
            throwError(SyntaxError, "cantBeParam")
        }

        if (
            state.currentCommandName !== null && 
            state.currentCommandParamsType[state.currentCommandParamsIndex] !== "string"
        ) {
            throwError(TypeError, "typeError", {
                shouldBe: state.currentCommandParamsType[state.currentCommandParamsIndex],
                got: "string",
                paramName: Object.keys(commandList.Commands[state.currentCommandName].parameters)[state.currentCommandParamsIndex]
            });
        }

        if (!strStartQuotes.includes(quote) && strEndQuotes.includes(quote)) {
            throwError(SyntaxError, "endQuoteUsedAtStart");
        }
    }

    function numberCheck() {
        if (!state.canBeParam) {
            throwError(SyntaxError, "cantBeParam");
        }

        if (
            state.currentCommandName !== null && 
            state.currentCommandParamsType[state.currentCommandParamsIndex] !== "number"
        ) {
            throwError(TypeError, "typeError", {
                shouldBe: state.currentCommandParamsType[state.currentCommandParamsIndex],
                got: "number",
                paramName: Object.keys(commandList.Commands[state.currentCommandName].parameters)[state.currentCommandParamsIndex]
            });
        }

    }

    function commandCheck(name) {
        if (state.currentCommandName !== null) {
            throwError(SyntaxError, "commandNesting")
        }

        if (!allCommandNames.includes(name)) {
            throwError(SyntaxError, "invalidCommandName")
        }
    }

    function leftBracketCheck() {
        if (state.currentCommandName === null) {
            throwError(SyntaxError, "wildLeftBracket")
        }

        if (state.currentCommandName !== null && state.currentCommandParamsIndex !== -1) {
            throwError(SyntaxError, "bracketNesting");
        }
    }

    function rightBracketCheck() {
        if (state.currentCommandName === null) {
            throwError(SyntaxError, "wildRightBracket");
        }

        if (state.currentCommandParamsIndex + 1 < state.currentCommandParamsType.length) {
            throwError(SyntaxError, "needMoreParam", {
                shouldBe: state.currentCommandParamsType.length,
                got: state.currentCommandParamsIndex + 1
            })
        }

        if (state.canBeParam && state.currentCommandParamsType.length > 0) {
            throwError(SyntaxError, "shouldBeParam");
        }

        const paramDetail = commandList.Commands[state.currentCommandName].parameters;
        const keys = Object.keys(paramDetail);
        const validSpeakers = idbData.Speakers.map((s => s.id));
        const validEmotes = idbData.Emotes.map((e => e.id));

        for (let i = 0; i < state.currentCommandParams.length; i++) {
            const param = state.currentCommandParams[i];

            if (paramDetail[keys[i]].forceSpeakerID && !validSpeakers.includes(param)) {
                throwError(RangeError, "speaker", {
                    got: param
                });
            }

            if (paramDetail[keys[i]].forceEmoteID && !validEmotes.includes(param)) {
                throwError(RangeError, "emote", {
                    got: param
                });
            }
        }
    }

    function commaCheck() {
        if (state.currentCommandParamsType.length === 0) {
            throwError(SyntaxError, "wildComma");
        }

        if (state.canBeParam) {
            throwError(SyntaxError, "shouldBeParam");
        }

        if (state.currentCommandParamsIndex + 1 > state.currentCommandParams.length) {
            throwError(SyntaxError, "extraParamGiven", {
                shouldBe: state.currentCommandParamsType.length,
                got: state.currentCommandParamsIndex
            });
        }
    }

    while (str.length > 0) {
        if (match(/^\n/)) {
            state.lineCount ++;
            if (state.inString) {
                state.currentStringContent += "\n";
            }
            continue;
        }

        if (match(quoteRegex)) {
            const quote = current;
            
            // if current quote is starting a string
            if (!state.inString) {
                stringStartQuoteCheck(quote);

                state.inString = true;
                state.stringQuoteIndex = strStartQuotes.indexOf(quote);
                state.currentStringContent = "";
                continue;
            }
            
            // if current quote is ending a string
            if (quote === strEndQuotes[state.stringQuoteIndex]) {
                state.inString = false;
                state.canBeParam = false;
                state.currentCommandParams.push(state.currentStringContent);
                state.currentStringContent = "";
                continue;
            }

            // current quote is inside a string and not the corrsponding ending quote
            // which means it ment to be a regular char

            state.currentStringContent += quote;
            continue;
        }

        if (state.inString) {
            const char = next();
            if (char === "\\") {
                state.currentStringContent += char + next();
            } else {
                state.currentStringContent += char;
            }
            continue;
        }

        // white space appeared outside a string
        if (match(/^\s+/)) {
            continue;
        }

        // match "//"
        if (match(/^\/\//)) {
            skipToEnd();
            continue;
        }
        
        /* matching numbers
            -?         | optional negative sign
            \d+        | one or more digits
            (?:\.\d+)? | optional dot and following deciman digits
        */
        if (match(/^-?\d+(?:\.\d+)?/)) {
            const num = new Number(current);

            numberCheck(num);

            state.canBeParam = false;
            state.currentCommandParams.push(num);

            continue;
        }

        /* matching command names
        [a-zA-Z_]  | a character in this range (a to z), (A to Z), (_)
        \w*        | any number of following word (same range as above with extra 0 to 9)
        */
        if (match(/^[a-zA-Z_]\w*/)) {
            const name = current;

            commandCheck(name);

            state.currentCommandName = name;
            
            continue;
        }

        if (match(/^\(/)) {
            leftBracketCheck();

            state.currentCommandParamsIndex = 0;
            state.currentCommandParamsType = Object.values(commandList.Commands[state.currentCommandName].parameters).map(c => c.type);
            state.currentCommandParams = [];
            state.canBeParam = true;
            
            continue;
        }

        if (match(/^\)/)) {
            rightBracketCheck();

            result.push({
                name: state.currentCommandName,
                parameters: state.currentCommandParams
            })

            state.currentCommandName = null;
            state.currentCommandParamsIndex = -1;
            state.currentCommandParamsType = [];
            state.currentCommandParams = [];
            state.canBeParam = false;

            continue;
        }

        if (match(/^,/)) {
            commaCheck();

            state.currentCommandParamsIndex ++;
            state.canBeParam = true;
            continue;
        }

        // fall back in edge case of all matches somehow did not consumed anything and cause a infinite loop
        next();
    }

    return result;
}
