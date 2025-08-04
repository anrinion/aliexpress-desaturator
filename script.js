// ==UserScript==
// @name         AliExpress Image Desaturator
// @version      0.0.1
// @description  Desaturates AliExpress, Ctrl+click to restore color for images
// @match        https://*.aliexpress.com/*
// @match        https://*.aliexpress.ru/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        img:not(.color-restored),
        picture img:not(.color-restored),
        [style*="background-image"]:not(.color-restored) {
            filter: grayscale(100%) brightness(1.15) contrast(0.9) !important;
            transition: filter 0.3s ease !important;
        }

        .color-restored {
            filter: grayscale(0%) !important;
        }

        * {
            color: #555 !important;
            border-color: #ccc !important;
        }

        *[style*="color"] {
            color: #555 !important;
        }

        *[style*="background-color"] {
            background-color: #fff !important;
        }

        path[fill]:not([fill="none"]),
        svg path[fill]:not([fill="none"]) {
            fill: #666 !important;
        }

        [class*="discount"],
        [class*="tag"],
        [class*="percent"],
        [class*="badge"] {
            background-color: transparent !important;
            color: #777 !important;
        }
    `;
    document.head.appendChild(style);

    function handleColorRestore(e) {
        if (!e.ctrlKey) return;

        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        const img = e.target.closest('img');
        const bg = e.target.closest('[style*="background-image"]');
        let target = img || bg;

        if (!target) {
            const parent = e.target.parentElement;
            if (parent) {
                const siblings = Array.from(parent.querySelectorAll('img, [style*="background-image"]'));
                target = Array.from(siblings).find(el => {
                    const rect = el.getBoundingClientRect();
                    const style = getComputedStyle(el);
                    return rect.width > 20 && rect.height > 20 && style.display !== 'none';
                });
            }
        }

        if (target) {
            target.classList.add('color-restored');
        }
    }

    document.addEventListener('mousedown', handleColorRestore, true);
    document.addEventListener('click', handleColorRestore, true);

    function isNonGrayRGB(color) {
        const match = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (!match) return false;
        const [r, g, b] = match.slice(1).map(Number);
        return !(r === g && g === b);
    }

    function desaturateSmallElements() {
        const all = document.body.getElementsByTagName("*");
        for (let el of all) {
            const h = el.offsetHeight;
            if (h > 0 && h < 60) {
                el.style.backgroundColor = '#fff';
            }

            const bgColor = getComputedStyle(el).backgroundColor;
            if (bgColor.startsWith('rgb') && isNonGrayRGB(bgColor)) {
                el.style.backgroundColor = '#fff';
            }

            const bg = getComputedStyle(el).background;
            if (bg.includes('gradient')) {
                el.style.background = '#fff';
            }
        }
    }

    let debounceTimer;
    function debouncedDesaturate() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(desaturateSmallElements, 100);
    }

    window.addEventListener('load', () => {
        desaturateSmallElements();
        const observer = new MutationObserver(() => {
            debouncedDesaturate();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    });
})();
