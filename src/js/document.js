// Reference document (partials/pages/document.hbs: « Mentions légales », any page with the « Document »
// template): table of contents from the h2 and h3 of the content, copy-link buttons on those headings, and
// the « Imprimer » button. Loaded by page.js only on such a page.
//
// The table of contents is the one of articles (article/toc.js). Without JavaScript there is none (the
// headings keep their anchors).
import { ensureHeadingIds, setUpHeadingLinks } from "./article/copy";
import { setUpToc } from "./article/toc";

export const setUpDocument = root => {
	const content = root.querySelector("[data-document-content]");
	if (!content) return;
	ensureHeadingIds(content);
	setUpToc(root.querySelector("[data-toc]"), content, {
		contentSelector: "[data-document-content]",
		// The headings of a page land lower under the sticky header than those of an article
		// (scroll-margin-top, src/css/pages/content.css)
		headingsOffset: 220,
	});
	setUpHeadingLinks(content);

	const print = root.querySelector("[data-document-print]");
	if (print && typeof window.print === "function") {
		print.hidden = false;
		print.addEventListener("click", () => window.print());
	}
};
