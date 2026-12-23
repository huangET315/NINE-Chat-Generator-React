# NINE-Chat-Generator-React
A tool that generate NINE Chat similar to the game Tribe Nine.
The tool could be accessed at https://huanget315.github.io/NINE-Chat-Generator-React/

This is a remake of my previous [NINE Chat Generator](https://github.com/huangET315/NINE-Chat-Generator) using [React](https://github.com/react/react). The purpose of this remake is to improve the overall structure of the code, which increase readability and made room for various new improvements, as well as fixing issues that are hard to deal with previously. See [Major Differences](#Major-Differences) for more info.

## Major Differences
- Multi-language support
    - New languages could be easily added simply by adding its corrsponding files and folder into the [local folder](https://github.com/huangET315/NINE-Chat-Generator-React/tree/master/src/i18n/locales).
- Larger storage size
    - This remake use [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) as storage instead of [localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage), it provided more storage with a clearer usage indicator.
- Proper command editor
   - [CodeMirror](https://codemirror.net/) was used as the command editor, which previously was just a textarea element. This brought a range of benefits including code and error highliting.
- Self-made command parser
   - More advanced command parser allowing strings and command's parameters to go across multiple lines where previously it was strictly limited at one command per line. It also supports various different start and end quotation mark for string.

## Major packages used in this project

- [react-modal](https://github.com/reactjs/react-modal)
- [idb-keyval](https://github.com/jakearchibald/idb-keyval)
- [react-markdown](https://github.com/remarkjs/react-markdown)
- [react-codemirror](https://github.com/uiwjs/react-codemirror)
- [gh-pages](https://github.com/tschaub/gh-pages)
