import { OGImageRoute } from "astro-og-canvas";
import { getPublishedPosts } from "../../lib/posts";

export const prerender = true;

const posts = await getPublishedPosts();

const pages: Record<string, { title: string; description: string }> = Object.fromEntries(
  posts.map((post) => [post.id, { title: post.data.title, description: post.data.description }])
);

// always include a generic fallback image at /og/default.png
pages["default"] = {
  title: "Phosphor",
  description: "Tech, dev & IA em português.",
};

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (_path, page: (typeof pages)[string]) => ({
    title: page.title,
    description: page.description,
    bgGradient: [[9, 12, 10]],
    border: { color: [110, 247, 165], width: 6, side: "inline-start" },
    padding: 80,
    font: {
      title: { color: [243, 243, 238], size: 64, lineHeight: 1.15, weight: "Normal" },
      description: { color: [122, 127, 121], size: 32, lineHeight: 1.4 },
    },
  }),
});
