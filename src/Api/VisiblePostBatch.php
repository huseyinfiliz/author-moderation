<?php

namespace HuseyinFiliz\AuthorModeration\Api;

use Closure;
use Flarum\Post\Post;
use Flarum\User\User;

class VisiblePostBatch
{
    /** @var array<int, true> */
    private array $pending = [];

    /** @var array<int, list<Post>> */
    private array $posts = [];

    public function __construct(private User $actor)
    {
    }

    /** @return Closure(): list<Post> */
    public function defer(int $discussionId): Closure
    {
        if (! isset($this->posts[$discussionId])) {
            $this->pending[$discussionId] = true;
        }

        return function () use ($discussionId): array {
            if ($this->pending) {
                $this->load();
            }

            return $this->posts[$discussionId];
        };
    }

    private function load(): void
    {
        $ids = array_keys($this->pending);

        // The single-discussion fast path checks hidePosts, which authors may
        // lack. The generic scope also applies private and third-party filters.
        $rows = Post::query()
            ->whereIn('posts.discussion_id', $ids)
            ->whereVisibleTo($this->actor)
            ->orderBy('posts.number')
            ->toBase()
            ->pluck('posts.discussion_id', 'posts.id');

        $this->posts += array_fill_keys($ids, []);
        $this->pending = [];

        $prototype = new Post;
        $prototype->exists = true;

        foreach ($rows as $postId => $discussionId) {
            $post = clone $prototype;
            $post->setRawAttributes(['id' => $postId], true);
            $this->posts[$discussionId][] = $post;
        }
    }
}
