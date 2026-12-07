import type { Language } from './language';
import hi from '../data-store/blogs/posts-hi.json';
import type { BlogPost } from './shared/schemas';

type HindiPost = {
  title: string;
  excerpt: string;
  category: string;
  blocks: { type: string; text: string; items?: string[] }[];
};

const HINDI_POSTS = hi as Record<string, HindiPost | undefined>;

export function resolveBlogPost(post: BlogPost, language: Language): BlogPost {
  if (language !== 'hi') return post;
  const copy = HINDI_POSTS[post.slug];
  if (!copy) return post;
  return {
    ...post,
    title: copy.title,
    excerpt: copy.excerpt,
    category: copy.category,
    blocks: copy.blocks as BlogPost['blocks'],
  };
}
