import { createCn } from "cn/config";

// globals.css의 글자 크기·모서리 토큰을 알려 줘야 text-label이 글자색을, rounded-full이 rounded-btn을 잘못 지우거나 남기지 않음
export const cn = createCn({
  extend: { classGroups: { "font-size": [{ text: ["micro", "caption", "label", "body", "body-strong", "section", "sheet-title", "title", "hero"] }], rounded: [{ rounded: ["btn", "sheet", "chip", "field"] }] } },
});
