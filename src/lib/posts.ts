import { getCollection, render, type CollectionEntry } from "astro:content";

export async function getPublishedPosts(): Promise<CollectionEntry<"posts">[]> {
  const posts = await getCollection("posts", ({ data }) => (import.meta.env.PROD ? !data.draft : true));
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getMinutesReadMap(posts: CollectionEntry<"posts">[]): Promise<Record<string, number>> {
  const entries = await Promise.all(
    posts.map(async (post) => {
      const { remarkPluginFrontmatter } = await render(post);
      const minutesRead = (remarkPluginFrontmatter as { minutesRead?: number }).minutesRead ?? 1;
      return [post.id, minutesRead] as const;
    })
  );
  return Object.fromEntries(entries);
}
