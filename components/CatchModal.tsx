"use client";

import { useEffect, useState } from "react";
import type { CatchItem } from "@/lib/types";
import { getWarnings } from "@/lib/regulation";

export default function CatchModal({
  item,
  readOnly,
  onClose,
  onDeleted,
}: {
  item: CatchItem;
  readOnly: boolean;
  onClose: () => void;
  onDeleted: () => void;
}) {
  const [index, setIndex] = useState(0);

  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    if (!window.confirm("이 기록과 사진을 삭제할까요? 되돌릴 수 없습니다."))
      return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/catches/${item.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setError(err.error ?? "삭제에 실패했습니다");
        return;
      }
      onDeleted();
    } catch {
      setError("서버에 연결할 수 없습니다");
    } finally {
      setDeleting(false);
    }
  }

  const photos = item.photos;
  const current = photos[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight")
        setIndex((i) => Math.min(i + 1, photos.length - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, photos.length]);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.8)",
        display: "grid",
        placeItems: "center",
        padding: 16,
        zIndex: 100,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "Canvas",
          color: "CanvasText",
          maxWidth: 800,
          width: "100%",
          maxHeight: "90vh",
          overflow: "auto",
          padding: 16,
          borderRadius: 8,
        }}
      >
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.url}
            alt={item.species_name ?? "조과 사진"}
            style={{ width: "100%", maxHeight: "60vh", objectFit: "contain" }}
          />
        ) : (
          <p>사진이 없는 기록입니다.</p>
        )}

        {photos.length > 1 && (
          <div
            style={{
              display: "flex",
              gap: 8,
              alignItems: "center",
              margin: "8px 0",
            }}
          >
            <button
              onClick={() => setIndex((i) => Math.max(i - 1, 0))}
              disabled={index === 0}
            >
              이전
            </button>
            <span>
              {index + 1} / {photos.length}
            </span>
            <button
              onClick={() =>
                setIndex((i) => Math.min(i + 1, photos.length - 1))
              }
              disabled={index === photos.length - 1}
            >
              다음
            </button>
          </div>
        )}

        <h3>{item.species_name ?? "어종 미상"}</h3>
        <p>잡은 날: {item.caught_at}</p>
        {item.length_cm != null && <p>크기: {item.length_cm}cm</p>}
        {item.location && <p>장소: {item.location}</p>}
        {item.memo && <p style={{ whiteSpace: "pre-wrap" }}>{item.memo}</p>}
        {getWarnings(item).map((w) => (
          <p key={w.kind} role="alert" style={{ color: "crimson" }}>
            {w.message}
          </p>
        ))}
        {getWarnings(item).length > 0 && (
          <p style={{ fontSize: 12, opacity: 0.7 }}>
            어종정보에 등록된 값을 기준으로 한 참고용 표시입니다.
          </p>
        )}
        {current && (
          <p style={{ fontSize: 12, opacity: 0.7 }}>
            사진 업로드: {current.uploaded_at}
          </p>
        )}
        {error && (
          <p role="alert" style={{ color: "crimson" }}>
            {error}
          </p>
        )}
        <div className="catches_modal" style={{ display: "flex", gap: 8 }}>
          <button onClick={onClose}>닫기</button>
          {!readOnly && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              style={{ color: "crimson" }}
            >
              {deleting ? "삭제 중..." : "삭제"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
