import sanitizeHtml from "sanitize-html";

/** Makes text from the lesson editor safe to put on a page. Server only. */
export const cleanHtml = (value: string | null | undefined) =>
  sanitizeHtml(value || "", {
    allowedTags: ["p", "br", "strong", "b", "em", "i", "u", "s", "a", "ol", "ul", "li", "h1", "h2", "h3", "h4", "blockquote", "pre", "code", "span", "sub", "sup", "img", "div"],
    allowedAttributes: { a: ["href", "target", "rel"], li: ["data-list"], img: ["src", "alt"], "*": ["class"] },
    allowedClasses: { "*": ["ql-align-*", "ql-indent-*", "ql-code-block", "ql-code-block-container"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "data"] },
    transformTags: { a: sanitizeHtml.simpleTransform("a", { target: "_blank", rel: "noopener noreferrer" }) },
  })
    // The editor saves every space as an unbreakable one, which makes lines split in the middle of words
    .replace(/&nbsp;|\u00a0/g, " ");
