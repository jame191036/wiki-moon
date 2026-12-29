'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Database,
  MessageSquare,
  Pin,
  Reply,
  Send,
  ThumbsUp,
  UserCircle2,
} from 'lucide-react';
import { createComment, getComments, likeComment } from '@/lib/api';
import type { CommentTargetType, WikiComment } from '@/types/wiki';

interface CommentSectionProps {
  gameId: string;
  gameSlug: string;
  targetType: CommentTargetType;
  targetKey: string;
  title?: string;
}

function formatThaiDate(iso: string) {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function CommentSection({
  gameId,
  gameSlug,
  targetType,
  targetKey,
  title = 'สมุดเยี่ยมและเทคนิคจากผู้เล่น',
}: CommentSectionProps) {
  const [comments, setComments] = useState<WikiComment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [authorName, setAuthorName] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [replyTo, setReplyTo] = useState<WikiComment | null>(null);

  const loadComments = useCallback(async () => {
    try {
      setError(null);
      const res = await getComments({
        game: gameSlug,
        targetType,
        targetKey,
      });
      setComments(res.data);
      setTotal(res.total);
    } catch {
      setError('ไม่สามารถโหลดคอมเมนต์ได้ในขณะนี้ กรุณาตรวจสอบว่า Backend ทำงานอยู่');
    } finally {
      setLoading(false);
    }
  }, [gameSlug, targetType, targetKey]);

  useEffect(() => {
    void loadComments();
    const savedName =
      typeof window !== 'undefined'
        ? window.localStorage.getItem('wiki-moon-author-name')
        : null;
    if (savedName) setAuthorName(savedName);
  }, [loadComments]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authorName.trim() || !content.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      window.localStorage.setItem('wiki-moon-author-name', authorName.trim());
      await createComment({
        gameId,
        targetType,
        targetKey,
        authorName: authorName.trim(),
        content: content.trim(),
        parentId: replyTo?.id,
      });
      setContent('');
      setReplyTo(null);
      await loadComments();
    } catch {
      setError('ส่งคอมเมนต์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLike(id: string) {
    try {
      await likeComment(id);
      await loadComments();
    } catch {
      // ignore transient like errors
    }
  }

  return (
    <section className="mt-10 almanac-card p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b-2 border-dashed border-[#d7be98]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#e6f3d8] border-2 border-[#4e8d32] text-[#2f5414] flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#3b2614]">{title}</h2>
            <p className="text-xs text-[#765638]">
              แบ่งปันทริค สอบถามจุดติดขัด หรือเพิ่มเติมข้อมูลได้เลย ({total} ความคิดเห็น)
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-[#f5ecdc] border-2 border-[#c8ab80] rounded-xl p-4 mb-6 space-y-3"
      >
        {replyTo && (
          <div className="flex items-center justify-between text-xs bg-[#e6f3d8] border border-[#74a94d] text-[#2f5414] px-3 py-2 rounded-lg">
            <span>
              กำลังตอบกลับความคิดเห็นของ <strong>{replyTo.authorName}</strong>
            </span>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              className="font-bold underline cursor-pointer"
            >
              ยกเลิก
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#5c3d22] mb-1">
              ชื่อผู้เล่น / นามแฝง
            </label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="เช่น ชาวไร่ฟลาวเวอร์บัด"
              className="w-full rounded-xl border-2 border-[#bfa27a] bg-[#fffaf0] px-3 py-2 text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#5c3d22] mb-1">
              ข้อความ
            </label>
            <textarea
              required
              minLength={2}
              maxLength={2000}
              rows={2}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="พิมพ์ความคิดเห็น คำถาม หรือสูตรลับที่อยากแชร์..."
              className="w-full rounded-xl border-2 border-[#bfa27a] bg-[#fffaf0] px-3 py-2 text-sm text-[#3b2614] focus:outline-none focus:border-[#5c3d22]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {error ? (
            <p className="text-xs text-[#9b2c4e] font-semibold">{error}</p>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#765638]">
              <Database className="w-3.5 h-3.5 text-[#4e8d32]" />
              บันทึกข้อมูลลง Supabase PostgreSQL อัตโนมัติ
            </span>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="almanac-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {submitting
                ? 'กำลังส่ง...'
                : replyTo
                  ? 'ส่งคำตอบกลับ'
                  : 'โพสต์ความคิดเห็น'}
            </span>
          </button>
        </div>
      </form>

      {/* Comment list */}
      {loading ? (
        <div className="text-center py-8 text-sm text-[#765638]">
          กำลังโหลดความคิดเห็น...
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-sm text-[#765638] border-2 border-dashed border-[#d7be98] rounded-xl bg-[#f9f2e4]">
          ยังไม่มีความคิดเห็นในหน้านี้ — มาเป็นคนแรกที่แชร์เทคนิคกันเลย!
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className={`rounded-xl border-2 p-4 ${
                comment.isPinned
                  ? 'border-[#d49b27] bg-[#fef7df]'
                  : 'border-[#d8c19e] bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <UserCircle2 className="w-6 h-6 text-[#7b4f2b] shrink-0" />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-[#3b2614]">
                      {comment.authorName}
                    </span>
                    {comment.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#f5c451] text-[#4c2e16] border border-[#5c3d22] px-2 py-0.5 rounded-full">
                        <Pin className="w-3 h-3" /> ปักหมุด
                      </span>
                    )}
                    <span className="text-xs text-[#8b6b49]">
                      {formatThaiDate(comment.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-2.5 text-sm text-[#4a311b] whitespace-pre-line leading-relaxed">
                {comment.content}
              </p>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#765638]">
                <button
                  type="button"
                  onClick={() => handleLike(comment.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5ecdc] border border-[#d8c19e] hover:border-[#5c3d22] hover:text-[#3b2614] font-semibold transition-colors cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-[#4e8d32]" />
                  <span>ถูกใจ ({comment.likesCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReplyTo(comment)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5ecdc] border border-[#d8c19e] hover:border-[#5c3d22] hover:text-[#3b2614] font-semibold transition-colors cursor-pointer"
                >
                  <Reply className="w-3.5 h-3.5 text-[#7b4f2b]" />
                  <span>ตอบกลับ</span>
                </button>
              </div>

              {comment.replies && comment.replies.length > 0 && (
                <div className="mt-3 pl-4 sm:pl-6 border-l-2 border-[#7b4f2b]/40 space-y-2.5">
                  {comment.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className="rounded-xl bg-[#f7efe0] border border-[#d8c19e] p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#3b2614]">
                          {reply.authorName}
                        </span>
                        <span className="text-[11px] text-[#8b6b49]">
                          {formatThaiDate(reply.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#4a311b] whitespace-pre-line">
                        {reply.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
