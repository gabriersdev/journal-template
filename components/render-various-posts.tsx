import {getPosts, PostData} from "@/libs/mdx";
import {PostCard} from "@/components/post-card";

type RenderVariousPostsProps = {
  posts?: PostData[];
  limit?: number;
};

export default function RenderVariousPosts({posts, limit}: RenderVariousPostsProps) {
  const sourcePosts = posts ?? getPosts();
  const displayPosts = typeof limit === "number" ? sourcePosts.slice(0, limit) : sourcePosts;

  return (
    <>
      {displayPosts.map((post) => (
        <PostCard key={post.slug} slug={post.slug} metadata={post.metadata}/>
      ))}
    </>
  );
}
