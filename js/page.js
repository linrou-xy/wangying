const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const overlay = find("#logonOverlay");
const pageHeader = find(".commbank-header");
let openPanel = null;

function closePanel() {
    if (!openPanel) return;
    const { trigger, dialog, panel, animationClass } = openPanel;

    openPanel = null;
    panel.style.display = "none";
    if (animationClass) panel.classList.remove(animationClass);
    overlay.style.display = "none";
    dialog.setAttribute("aria-modal", "false");
    dialog.setAttribute("aria-hidden", "true");
    trigger.setAttribute("aria-expanded", "false");
    document.body.classList.remove("has-open-panel");
    trigger.focus({ preventScroll: true });
}

function registerPanel({ opener, closer, dialogSelector, panelSelector, focusSelector, display, shade, animationClass }) {
    const trigger = find(opener);
    const dialog = find(dialogSelector);
    const panel = find(panelSelector);
    const close = find(closer);
    if (!trigger || !dialog || !panel || !close) return;

    dialog.setAttribute("aria-hidden", "true");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", dialog.id);
    trigger.addEventListener("click", (event) => {
        event.preventDefault();
        if (openPanel?.trigger === trigger) {
            closePanel();
            return;
        }
        closePanel();
        openPanel = { trigger, dialog, panel, animationClass };
        panel.style.display = display;
        if (shade) overlay.style.display = "block";
        if (animationClass) panel.classList.add(animationClass);
        dialog.setAttribute("aria-modal", "true");
        dialog.removeAttribute("aria-hidden");
        trigger.setAttribute("aria-expanded", "true");
        document.body.classList.add("has-open-panel");
        (find(focusSelector, panel) || close).focus({ preventScroll: true });
    });
    close.addEventListener("click", (event) => {
        event.preventDefault();
        closePanel();
    });
}

registerPanel({
    opener: "#skiplogon",
    closer: "#logon-cross",
    dialogSelector: "#logonDialog",
    panelSelector: "#logonModal",
    focusSelector: ".logon-list-item",
    display: "flex",
    shade: true,
    animationClass: "logon-open",
});
registerPanel({
    opener: ".hamburger-menu-icon",
    closer: "#ham-icon-cross",
    dialogSelector: "#hamDialog",
    panelSelector: "#hamModal",
    focusSelector: ".hamburger-menu-list a",
    display: "block",
    shade: true,
    animationClass: "ham-open",
});
registerPanel({
    opener: "#skipsearch",
    closer: ".header-search-back-button",
    dialogSelector: "#dialog1",
    panelSelector: "#searchModal",
    focusSelector: "#header-search-input-box",
    display: "block",
    shade: false,
});

overlay?.addEventListener("click", closePanel);

document.addEventListener("keydown", (event) => {
    if (event.key === " " && event.target.matches("a[role='button']")) {
        event.preventDefault();
        event.target.click();
    }
    if (!openPanel) return;
    if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
    }
    if (event.key !== "Tab") return;
    const focusable = all("a[href], button:not([disabled]), input:not([disabled])", openPanel.panel)
        .filter((element) => element.getClientRects().length && element.tabIndex >= 0);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
    }
});

const search = find("#header-search-input-box");
const popularSearch = find(".popular-search-title");
const searchHeading = find(".popular-search-category");
search?.addEventListener("input", () => {
    const keywords = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    for (const item of all("li", popularSearch)) {
        item.hidden = keywords.length > 0 && !keywords.every((keyword) => item.textContent.toLowerCase().includes(keyword));
    }
    searchHeading.hidden = !find("li:not([hidden])", popularSearch);
});
find(".header-search-close")?.addEventListener("click", (event) => {
    event.preventDefault();
    search.value = "";
    search.dispatchEvent(new Event("input"));
    search.focus();
});

for (const button of all(".cmp-accordion__button")) {
    const item = button.closest(".cmp-accordion__item");
    const content = find(".cmp-accordion__panel", item);
    button.setAttribute("aria-controls", content.id);
    button.addEventListener("click", () => {
        const expanded = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(expanded));
        content.classList.toggle("cmp-accordion__panel--hidden", !expanded);
        content.classList.toggle("cmp-accordion__panel--expanded", expanded);
        content.setAttribute("aria-hidden", String(!expanded));
        item.toggleAttribute("data-cmp-expanded", expanded);
    });
}

const mobile = matchMedia("(max-width: 977px)");
for (const button of all(".mobile-accordion-button button")) {
    const content = button.parentElement.nextElementSibling;
    button.addEventListener("click", () => {
        const expanded = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(expanded));
        content.setAttribute("aria-hidden", String(!expanded));
        button.classList.toggle("arrow-up", expanded);
        button.classList.toggle("arrow-down", !expanded);
        content.classList.toggle("is-mobile-collapsed", !expanded);
    });
}

const lowMotion = matchMedia("(prefers-reduced-motion: reduce)");
for (const carousel of all(".card-section.slide-show")) {
    const number = carousel.id.split("-").at(-1);
    const prev = find("#cards-slick-arrow-prev-" + number);
    const next = find("#cards-slick-arrow-next-" + number);
    prev.setAttribute("aria-label", "Previous");
    next.setAttribute("aria-label", "Next");
    for (const [button, direction] of [[prev, -1], [next, 1]]) {
        button.addEventListener("click", () => {
            const cards = carousel.children;
            const stride = cards[1].offsetLeft - cards[0].offsetLeft;
            carousel.scrollBy({ left: direction * stride, behavior: lowMotion.matches ? "instant" : "smooth" });
        });
    }
    const update = () => {
        prev.disabled = carousel.scrollLeft <= 2;
        next.disabled = carousel.scrollWidth - carousel.clientWidth - carousel.scrollLeft <= 2;
    };
    carousel.addEventListener("scroll", update, { passive: true });
    new ResizeObserver(update).observe(carousel);
    update();
}

const cookie = find(".cookie-banner-module");
find(".cookie-banner-close", cookie)?.addEventListener("click", () => {
    cookie.classList.add("is-closing");
    cookie.hidden = true;
    try {
        localStorage.setItem("commbank-public-page-notice", "dismissed");
    } catch {
        // The notice can still be closed when browser storage is unavailable.
    }
});
try {
    cookie.hidden = localStorage.getItem("commbank-public-page-notice") === "dismissed";
} catch {
    // Keep the notice visible when browser storage is unavailable.
}
find(".cookie-banner-config a:last-child")?.addEventListener("click", (event) => {
    if (event.currentTarget.getAttribute("href") !== "#") return;
    event.preventDefault();
    find(".cookie-banner-close", cookie)?.click();
});

const anchorLinks = all(".anchor-module nav ul a[data-target]");
const anchorBar = find(".anchor-module");
const returnControl = find("#scrollTrigger");
const groups = anchorLinks.map((link) => document.getElementById(link.hash.slice(1)));
const placeholder = document.createElement("div");
anchorBar.before(placeholder);

function syncPagePosition() {
    const threshold = placeholder.getBoundingClientRect().top;
    const sticky = threshold < 0;
    const height = anchorBar.offsetHeight;

    placeholder.style.height = sticky ? height + "px" : "";
    anchorBar.classList.toggle("sticky", sticky);
    document.documentElement.style.setProperty("--anchor-height", height + "px");
    returnControl.classList.toggle("visible", window.scrollY > 650);

    let activeIndex = 0;
    for (const [index, group] of groups.entries()) {
        if (group && group.getBoundingClientRect().top <= height + 32) activeIndex = index;
    }
    for (const [index, link] of anchorLinks.entries()) {
        link.parentElement.classList.toggle("active", index === activeIndex);
    }
}

function showAnchor() {
    if (!mobile.matches || !location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    const group = target?.closest(".mobile-accordion-body.is-mobile-collapsed");
    if (group) {
        find("button", group.previousElementSibling)?.click();
        target.scrollIntoView();
    }
}

returnControl?.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: lowMotion.matches ? "instant" : "smooth" });
});
window.addEventListener("scroll", syncPagePosition, { passive: true });
window.addEventListener("resize", syncPagePosition);
window.addEventListener("hashchange", showAnchor);
syncPagePosition();
showAnchor();

