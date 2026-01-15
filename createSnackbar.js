const types = ['log', 'error']

window.addEventListener("message", (event) => {
    if (event.source !== window)
        return
    if (event.data.type && types.includes(event.data.type)) {
        // Snackbar creation.
        const snackbar = document.createElement('div')
        snackbar.classList.add('snackbar')

        // Logo image.
        const logoContainer = document.createElement('div')
        logoContainer.classList.add('snackbar-logo-container')
        snackbar.appendChild(logoContainer)

        const logoImg = document.createElement('img')
        logoImg.classList.add('snackbar-logo')
        switch (event.data.type) {
            case 'log':
                logoImg.src = chrome.runtime.getURL('assets/icons/console_icon.png')
                logoImg.style.filter = 'brightness(0) saturate(100%) invert(60%) sepia(95%) saturate(2409%) hue-rotate(175deg) brightness(95%) contrast(96%)'
                break
            case 'error':
                logoImg.src = chrome.runtime.getURL('assets/icons/error_icon.png')
                break
        }
        logoImg.width = 30
        logoImg.height = 30
        logoContainer.appendChild(logoImg)

        // Log text.
        const contentContainer = document.createElement('div')
        contentContainer.classList.add('snackbar-content-container')
        snackbar.appendChild(contentContainer)

        const contentText = document.createElement('div')
        contentText.classList.add('snackbar-content')
        contentText.textContent = `${event.data.payload.join(' ')}`
        contentContainer.appendChild(contentText)

        // Stack origin text.
        const stackText = document.createElement('div')
        stackText.classList.add('snackbar-stack')
        switch (event.data.type) {
            case 'log':
                stackText.textContent = trimOrigin(event.data.origin, true)
                break
            case 'error':
                stackText.textContent = trimOrigin(event.data.origin, true) + ':' + event.data.lineno
                break
        }
        snackbar.appendChild(stackText)

        // Button that expands the snackbar,
        const expandBtn = document.createElement('button')
        expandBtn.classList.add('snackbar-exp-btn')
        snackbar.appendChild(expandBtn)

        const expandBtnImg = document.createElement('img')
        expandBtnImg.classList.add('snackbar-exp-btn-img')
        expandBtnImg.src = chrome.runtime.getURL('assets/icons/expand_icon.png')
        expandBtnImg.width = 15
        expandBtnImg.height = 15
        expandBtn.appendChild(expandBtnImg)

        const expStackText = document.createElement('div')
        expStackText.classList.add('snackbar-stack')
        expStackText.style.textAlign = 'left'
        expStackText.style.marginLeft = '0'
        contentContainer.appendChild(expStackText)

        expandBtn.addEventListener('click', () => {
            if (expandBtnImg.style.transform === 'rotate(180deg)') {
                // Shrinks snackbar, reverts any changes made below.
                snackbar.style.width = ''
                snackbar.style.height = '60px'
                snackbar.style.justifyContent = 'center'
                snackbar.style.alignContent = 'center'
                snackbar.style.padding = '0 10px'

                contentText.style.whiteSpace = 'nowrap'

                stackText.textContent = trimOrigin(event.data.origin, true)
                expStackText.textContent = ''
                expStackText.style.whiteSpace = 'nowrap'

                expandBtnImg.style.transform = 'rotate(0deg)'

            } else {
                // Expands snackbar.
                snackbar.style.height = 'auto'
                snackbar.style.padding = '20px 10px'
                snackbar.style.right = '0';

                contentText.style.whiteSpace = 'normal'             // Allows content text to create newline.

                // Moves stack text to below the main content text.
                expStackText.textContent = event.data.origin
                stackText.textContent = ''
                expStackText.style.whiteSpace = 'normal'

                // Rotates button image.
                expandBtnImg.style.transform = 'rotate(180deg)'
            }
        })

        // Button that removes the snackbar.
        const removeBtn = document.createElement('button')
        removeBtn.classList.add('snackbar-rmv-btn')
        snackbar.appendChild(removeBtn)

        const removeBtnImg = document.createElement('img')
        removeBtnImg.classList.add('snackbar-rmv-btn-img')
        removeBtnImg.src = chrome.runtime.getURL('assets/icons/remove_icon.png')
        removeBtnImg.width = 15
        removeBtnImg.height = 15
        removeBtn.appendChild(removeBtnImg)

        removeBtn.addEventListener('click', () => {
            if (snackbar)
                snackbar.remove()
        })

        const container = document.querySelector('.snackbar-container')
        container.appendChild(snackbar)
    }
})

function trimOrigin(origin, simplify) {
    let start = 0
    let end = origin.length

    while (start < origin.length) {
        if (origin.charAt(start) === '(')
            break
        start++
    }

    while (end > 0) {
        if (origin.charAt(end) === ')')
            break
        end--
    }

    return simplify ? simplifyOrigin(origin.substring(start + 1, end)) : origin.substring(start + 1, end)
}

function simplifyOrigin(origin) {
    let start = origin.length - 1
    while (start > 0) {
        if (origin.charAt(start) !== '/') {
            start--
        } else {
            break
        }
    }

    if (start == 0)
        start--

    return origin.substring(start + 1, origin.length)
}