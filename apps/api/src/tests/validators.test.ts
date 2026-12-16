import { describe, expect, it } from "vitest";
import { caseStudyInput, faqInput, leadInput, postInput } from "@siam/shared";

describe("leadInput", () => {
  const valid = { name: "Rahim Uddin", email: "rahim@example.com", message: "I need help with local SEO." };

  it("accepts a valid enquiry and defaults the source", () => {
    const result = leadInput.parse(valid);
    expect(result.source).toBe("contact");
  });

  it("rejects a bad email", () => {
    expect(leadInput.safeParse({ ...valid, email: "nope" }).success).toBe(false);
  });

  it("rejects a message that is too short", () => {
    expect(leadInput.safeParse({ ...valid, message: "hi" }).success).toBe(false);
  });

  it("turns empty optional fields into undefined", () => {
    const result = leadInput.parse({ ...valid, phone: "", website: "" });
    expect(result.phone).toBeUndefined();
    expect(result.website).toBeUndefined();
  });

  it("passes the honeypot value through so the route can drop it", () => {
    expect(leadInput.parse({ ...valid, hp: "bot" }).hp).toBe("bot");
  });
});

describe("content inputs", () => {
  it("requires URL-safe slugs", () => {
    const base = { title: "Title here", industry: "Retail", summary: "A long enough summary." };
    expect(caseStudyInput.safeParse({ ...base, slug: "Bad Slug" }).success).toBe(false);
    expect(caseStudyInput.safeParse({ ...base, slug: "good-slug" }).success).toBe(true);
  });

  it("defaults posts to unpublished", () => {
    const post = postInput.parse({
      slug: "my-post",
      title: "My post",
      excerpt: "A short excerpt here.",
      body: "Body text",
    });
    expect(post.published).toBe(false);
    expect(post.tags).toEqual([]);
  });

  it("defaults FAQs to the home page", () => {
    const faq = faqInput.parse({ question: "What is AEO?", answer: "Answer engine optimization." });
    expect(faq.page).toBe("home");
  });
});
