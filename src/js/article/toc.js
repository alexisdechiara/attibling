// Table of contents (partials/article/toc.hbs) with tocbot, from the h2 and h3 of the content; shown
// when there are at least two. Articles and reference documents (document.js) share it. Where it sits
// beside the text (past phones, but for an article in style « Immersif »: the CSS makes it sticky) the disclosure is kept open; elsewhere it is a « Sommaire » button.
// tocbot (14 KB) is only fetched when the table will be shown (two headings or more).

// Left out of the table of contents: headings inside Ghost cards (header, signup, toggle…) are not
// sections of the text, and an author can leave one out with the class js-toc-ignore. The rule of
// src/css/components/toc.css that shows the box before this script runs counts the same headings.
const IGNORED = ".js-toc-ignore, .en-bref, .kg-card *";

// A section (h2) with sub-sections (h3) gets a button that folds them away, so a long table shows the
// sections below without scrolling. Open at first; the state lasts for the page. tocbot only changes
// classes when the reader scrolls, never this attribute. While a folded section is being read, the CSS
// marks the section itself (src/css/components/toc.css).
const setUpFolds = toc => {
	const list = toc.querySelector("[data-toc-list]");
	const chevron = toc.querySelector("[data-toc-chevron]");
	if (!list || !chevron) return;
	list.querySelectorAll(":scope > .toc-list > .toc-list-item").forEach(item => {
		const link = item.querySelector(":scope > .toc-link");
		const sub = item.querySelector(":scope > .toc-list");
		if (!link || !sub) return;
		const button = document.createElement("button");
		button.type = "button";
		button.className = "toc-fold";
		button.append(chevron.content.cloneNode(true));
		const label = folded =>
			(folded ? list.dataset.unfold : list.dataset.fold).replace("{section}", link.textContent.trim());
		const set = folded => {
			sub.hidden = folded;
			item.toggleAttribute("data-folded", folded);
			button.setAttribute("aria-expanded", String(!folded));
			button.setAttribute("aria-label", label(folded));
		};
		set(false);
		button.addEventListener("click", () => set(!sub.hidden));
		link.after(button);
	});
};

// contentSelector: the content, as tocbot wants it. headingsOffset: how far from the top of the window a
// heading becomes the current one (px).
export const setUpToc = (toc, content, { contentSelector = "[data-article-content]", headingsOffset = 120 } = {}) => {
	if (!toc || !content) return;
	// Only the headings tocbot will list: a « Sommaire » box with nothing under it helps nobody
	const headings = [...content.querySelectorAll("h2, h3")].filter(heading => !heading.matches(IGNORED));
	if (headings.length < 2) return;
	toc.hidden = false;
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	import("tocbot")
		.then(({ default: tocbot }) =>
			tocbot.init({
				tocSelector: "[data-toc-list]",
				contentSelector,
				headingSelector: "h2, h3",
				ignoreSelector: IGNORED,
				hasInnerContainers: true,
				orderedList: false,
				// In an article, a heading is the current one once it is within 120 px (+10) of the top. A link of the table must
				// bring its heading above that line, or the entry before it stays the highlighted one: tocbot
				// scrolls it to 96 px, and so does the browser when it then focuses the heading (the page's
				// scroll-padding-top plus the heading's scroll-margin-top, src/css/article/content.css)
				headingsOffset,
				scrollSmooth: !reducedMotion,
				scrollSmoothOffset: -96,
				collapseDepth: 6,
			}),
		)
		.then(() => setUpFolds(toc))
		.catch(() => {});

	// In the margin the CSS makes the disclosure itself sticky (src/css/components/toc.css)
	const inMargin = () => getComputedStyle(toc).position === "sticky";
	let wasInMargin = null;
	const layout = () => {
		const now = inMargin();
		if (now !== wasInMargin) toc.open = now;
		wasInMargin = now;
	};
	layout();
	new ResizeObserver(layout).observe(document.documentElement);
	window.addEventListener("attibling:reading", () => requestAnimationFrame(layout));
	// A link chosen in the « Sommaire » button closes it
	toc.addEventListener("click", event => {
		if (event.target.closest("a") && !inMargin()) toc.open = false;
	});
};
