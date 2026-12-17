import { StreamLanguage, HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Tag } from "@lezer/highlight";
import commandList from "./../../assets/commandList.json";

const commands = Object.keys(commandList.Commands);

const invalidTag = Tag.define("invalid");
const commandTag = Tag.define("command");

// must be paired in the same index
const strStartQuotes = ['"', "'", '“', '‘', "«", "‹"];
const strEndQuotes =   ['"', "'", '”', '’', "»", "›"];
let quoteRegexStr = "^[";
new Set([...strStartQuotes, ...strEndQuotes]).forEach((val, _, __) => {
    quoteRegexStr += val;
});
quoteRegexStr += "]"
const quoteRegex = new RegExp(quoteRegexStr);

export const commandLanguage = StreamLanguage.define({
    startState() {
        return {
            currentCommand: null,
            currentParamIndex: 0,
            currentCommandParams: [],
            canBeParam: false, // the next token could be param or not

            inString: false,
            stringQuoteIndex: -1
        };
    },

    token(stream, state) {
        if (stream.eatSpace()) {
            return null;
        }

        if (stream.match(quoteRegex)) {
            const quote = stream.current();

            let invalid = (
                !state.canBeParam || 
                (
                    state.currentCommand !== null && 
                    state.currentCommandParams[state.currentParamIndex] !== "string"
                ) ||
                (
                    state.currentParamIndex + 1 > state.currentCommandParams.length
                )
            );

            if (!state.inString) {
                if (!strStartQuotes.includes(quote) && strEndQuotes.includes(quote)) {
                    return "invalid";
                }
                state.inString = true;
                state.stringQuoteIndex = strStartQuotes.indexOf(quote)
            } else if (quote === strEndQuotes[state.stringQuoteIndex]) {
                state.inString = false;
                state.canBeParam = false;
            }

            return "string" + (invalid ? " invalid" : "");
        }

        if (state.inString) {
            let invalid = (
                !state.canBeParam || 
                (
                    state.currentCommand !== null && 
                    state.currentCommandParams[state.currentParamIndex] !== "string"
                ) ||
                (
                    state.currentParamIndex + 1 > state.currentCommandParams.length
                )
            );

            const char = stream.next();

            if (char === "\\") {
                stream.next();
                return "escape" + (invalid ? " invalid" : "");
            }
            return "string" + (invalid ? " invalid" : "");
        }

        if (stream.match("//")) {
            stream.skipToEnd();
            return "comment";
        }

        /*
        -?         | optional negative sign
        \d+        | one or more digits
        (?:\.\d+)? | optional dot and following deciman digits
        */
        if (stream.match(/^-?\d+(?:\.\d+)?/)) {
            let invalid = (
                !state.canBeParam || 
                (
                    state.currentCommand !== null && 
                    state.currentCommandParams[state.currentParamIndex] !== "number"
                ) ||
                (
                    state.currentParamIndex + 1 > state.currentCommandParams.length
                )
            );

            state.canBeParam = false;

            return "number" + (invalid ? " invalid" : "");
        }

        /*
        [a-zA-Z_]  | a character in this range (a to z), (A to Z), (_)
        \w*        | any number of following word (same range as above with extra 0 to 9)
        */
        if (stream.match(/^[a-zA-Z_]\w*/)) {
            // stream.match will consume what it matched, and stream.current return the consumed part
            const word = stream.current();

            if (commands.includes(word)) {
                state.currentCommand = word;
                state.currentParamIndex = 0;
                state.currentCommandParams = Object.values(commandList.Commands[word].parameters).map(command => command.type)
                return "command";
            }

            return "invalid";
        }

        if (stream.match(/^[()]/)) {
            const char = stream.current();

            if (char === "(") {
                if (state.currentCommand === null) {
                    return "invalid";
                }
                state.canBeParam = true;
            }

            if (char === ")") {
                let invalid = (
                    state.currentParamIndex + 1 < state.currentCommandParams.length ||
                    (state.canBeParam && state.currentCommandParams.length > 0)
                );

                state.currentCommand = null;
                state.currentParamIndex = 0;
                state.currentCommandParams = [];

                return invalid ? "invalid" : "bracket"
            }

            return "bracket";
        }

        if (stream.match(/^,/)) {
            if (state.currentCommand !== null) {
                state.currentParamIndex ++;
                if (state.canBeParam) {
                    return "invalid";
                }
                state.canBeParam = true;
                if (state.currentParamIndex + 1 > state.currentCommandParams.length) {
                    return "invalid";
                }
            }

            return "punctuation";
        }
        
        stream.next();
        return null;
    },

    tokenTable: {
        "command": commandTag,
        "invalid": invalidTag
    }
});

export const commandHighlight = syntaxHighlighting(HighlightStyle.define([
    {
        tag: commandTag,
        color: "#e79224"
    },
    {
        tag: invalidTag,
        textDecoration: "underline #ec3a3a wavy"
    }
]));