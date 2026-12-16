import sanitizeHtml from "sanitize-html";

const colors = [/^#[\da-f]{3,4}(?:[\da-f]{2}){0,2}$/i, /^[a-z]{3,20}$/i, /^rgba?\([\d.,%\s]+\)$/i];

const options: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "div", "span", "br", "hr", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i",
    "u", "s", "small", "mark", "sub", "sup", "ul", "ol", "li", "blockquote", "a", "bdi",
  ],
  transformTags: { h1: "h2" },
  allowedAttributes: {
    "*": ["class", "style", { name: "dir", values: ["rtl", "ltr", "auto"] }],
    a: ["href", "title"],
  },
  allowedClasses: { "*": ["highlight", "note", "lead"] },
  allowedStyles: {
    "*": {
      color: colors,
      "background-color": colors,
      "text-align": [/^(?:left|right|center|justify|start|end)$/],
      "font-size": [/^(?:1[2-9]|2\d|3[0-2])px$/, /^(?:0\.[89]|1(?:\.\d{1,2})?|2)(?:em|rem)$/],
      "font-weight": [/^(?:normal|bold|[1-9]00)$/],
      "font-style": [/^(?:italic|normal)$/],
      "text-decoration": [/^(?:underline|line-through|none)$/],
      "line-height": [/^(?:1(?:\.\d{1,2})?|2)$/],
    },
  },
  allowedSchemes: ["https", "http", "mailto", "tel"],
  allowProtocolRelative: false,
};

export const productDescriptionHtml = (description: string): string => sanitizeHtml(description, options);

export const productDescriptionText = (description: string | null): string => {
  if (!description) return "";
  return sanitizeHtml(description.replace(/<\/?(?:p|li|br|div|h[1-6])\b/gi, " $&"), {
    allowedTags: [],
    allowedAttributes: {},
  }).replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();
};
