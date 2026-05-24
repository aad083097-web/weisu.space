'use client';

import { formatDate } from '@/lib/utils';

interface Author {
  name: string;
  avatar: string | null;
  initial: string;
}

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  user?: any;
  guestProfile?: any;
  replies?: Reply[];
}

interface CommentThreadProps {
  comment: Reply;
  getAuthor: (c: any) => Author;
  onReply: (id: string, name: string) => void;
  depth?: number;
  maxDepth?: number;
  /** 被回复的用户名 */
  parentAuthorName?: string;
}

const INDENT = 44; // px

export function CommentThread({
  comment,
  getAuthor,
  onReply,
  depth = 0,
  maxDepth = 3,
  parentAuthorName,
}: CommentThreadProps) {
  const author = getAuthor(comment);
  const replies = comment.replies || [];
  const canReply = depth < maxDepth;
  const isRoot = depth === 0;
  // depth=1 缩进 44px；depth≥2 不再额外缩进（与二级持平）
  const needsIndent = depth === 1;

  return (
    <div className="space-y-3" style={needsIndent ? { marginLeft: INDENT } : undefined}>
      {/* 当前评论 */}
      <div className="flex gap-3">
        <div
          className={`${isRoot ? 'w-8 h-8' : 'w-7 h-7'} rounded-full bg-gradient-to-br from-rose-400/30 to-aurora-violet/25 flex items-center justify-center text-cream-50/85 font-serif italic shrink-0 ${
            isRoot ? 'text-sm' : 'text-[11px]'
          }`}
        >
          {author.initial}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`font-serif italic text-cream-50/90 ${
                isRoot ? 'text-sm' : 'text-xs'
              }`}
            >
              {parentAuthorName ? (
                <>{author.name} <span className="text-cream-50/35">›</span> <span className="text-cream-50/60">{parentAuthorName}</span></>
              ) : (
                author.name
              )}
            </span>
            <span className="text-[11px] text-cream-50/35">
              {formatDate(comment.createdAt)}
            </span>
          </div>
          <p
            className={`text-cream-50/75 leading-relaxed ${
              isRoot ? 'text-sm' : 'text-xs'
            }`}
          >
            {comment.content}
          </p>
          {canReply && (
            <button
              onClick={() => onReply(comment.id, author.name)}
              className="text-[11px] text-cream-50/40 hover:text-rose-300 mt-1 transition-colors"
            >
              回复
            </button>
          )}
        </div>
      </div>

      {/* 递归渲染回复 */}
      {replies.length > 0 && (
        <div className="space-y-3 pt-1">
          {replies.map((reply: Reply) => (
            <CommentThread
              key={reply.id}
              comment={reply}
              getAuthor={getAuthor}
              onReply={onReply}
              depth={depth + 1}
              maxDepth={maxDepth}
              parentAuthorName={author.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}