import type { Post } from "../types";

// DB에 category 컬럼이 생기기 전까지 쓰는 임시 매핑
// 기본은 materials(재료) 키워드로 분류하고, 특정 작품만 바꾸려면 CATEGORY_OVERRIDES에 id를 추가한다
export const CATEGORIES = ["PAINTING", "DIGITAL", "WORKS ON PAPER", "MIXED MEDIA"] as const;
export type Category = (typeof CATEGORIES)[number];

const CATEGORY_OVERRIDES: Record<string, Category> = {
  // "작품 id": "PAINTING",
};

const RULES: [RegExp, Category][] = [
  [/digital/i, "DIGITAL"],
  [/mixed|installation/i, "MIXED MEDIA"],
  [/paper|watercolor|ink|pastel|gouache/i, "WORKS ON PAPER"],
];

export function getCategory(post: Post): Category {
  const override = CATEGORY_OVERRIDES[post.id];
  if (override) return override;
  const rule = RULES.find(([pattern]) => pattern.test(post.materials ?? ""));
  return rule ? rule[1] : "PAINTING";
}
