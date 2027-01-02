<?php

namespace HuseyinFiliz\AuthorModeration\Api;

use Flarum\Api\Context;
use Flarum\Api\Schema\Relationship\ToMany;
use Flarum\Discussion\Discussion;
use HuseyinFiliz\AuthorModeration\AuthorPermissions;
use WeakMap;

class DiscussionPosts
{
    public function __construct(protected AuthorPermissions $permissions)
    {
    }

    public function __invoke(ToMany $field): ToMany
    {
        $original = clone $field;
        $batches = new WeakMap;

        return $field->get(function (Discussion $discussion, Context $context) use ($original, $batches) {
            $actor = $context->getActor();

            if (! $this->permissions->canViewHiddenReplies($actor, $discussion)) {
                return $original->getValue($context);
            }

            // Core resolves deferred fields after collecting the models at each level.
            $batch = $batches[$context->serializer ?? $context->request] ??= new VisiblePostBatch($actor);

            return $batch->defer($discussion->id);
        });
    }
}
