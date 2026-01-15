// Intercepts console.log functions by overwriting it in the main world.
// Must use logRef for any logs for debug purposes, otherwise may cause a recursive error.

console.log('Extension loaded.')

// Saved reference for console.log
const logRef = console.log

// Container where snackbars is instantiated.
const container = document.createElement('div')
container.classList.add('snackbar-container')
document.body.appendChild(container)

console.log = function(...args) {
    const stack = new Error().stack
    const stackArr = stack.split('\n').map(elem => elem.trim())
    const origin = stackArr[2]      // Origin of console.log call.

    // Sends message to a script in an isolated world, assets will not work otherwise.
    window.postMessage({
        type: "log",
        payload: args,
        stackTrace: stackArr,
        origin: origin
    }, "*")
}

window.onerror = function(message, source, lineno, colno, error) {
    window.postMessage({
        type: "error",
        payload: [message],
        stackTrace: [],
        origin: source,
        lineno: colno,
    }, "*")
}
