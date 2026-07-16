import rss from "@astrojs/rss";
import { getPublishedPosts } from "../lib/posts";

export const prerender = true;

export async function GET(context) {
  const posts = await getPublishedPosts();

  return rss({
    title: "Phosphor",
    description: "Ensaios, tutoriais e curadoria sobre desenvolvimento e inteligência artificial — em português.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/ensaios/${post.id}/`,
      categories: [post.data.category, ...post.data.tags],
    })),
    customData: `<language>pt-br</language>`,
  });
}
