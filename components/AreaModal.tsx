"use client";

import { useCallback, useEffect, useState } from "react";
import type { Area, AreaDetail, CatchItem } from "@/lib/types";
import CatchModal from "./CatchModal";
import { getWarnings } from "@/lib/regulation";

export default function AreaModal({
  area,
  readOnly,
  onClose,
  onChanged,
}: {
  area: Area;
  readOnly: boolean;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [detail, setDetail] = useState<AreaDetail | null>(null);
  const [items, setItems] = useState<CatchItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedCatch, setSelectedCatch] = useState<CatchItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    try {
      const res = await fetch(`/api/areas/${area.id}`);
      if (res.ok) setDetail(await res.json());
    } catch {
      // 요약을 못 불러와도 목록은 계속 보여줌
    }
  }, [area.id]);

  const loadPage = useCallback(
    async (p: number, replace: boolean) => {
      try {
        const res = await fetch(`/api/catches?area=${area.id}&page=${p}`);
        if (!res.ok) {
          setError("기록을 불러오지 못했습니다");
          return;
        }
        const data: { items: CatchItem[]; hasMore: boolean } = await res.json();
        setItems((prev) => (replace ? data.items : [...prev, ...data.items]));
        setHasMore(data.hasMore);
        setPage(p);
        setError(null);
      } catch {
        setError("서버에 연결할 수 없습니다");
      }
    },
    [area.id],
  );

  useEffect(() => {
    loadDetail();
    loadPage(1, true);
  }, [loadDetail, loadPage]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !selectedCatch) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, selectedCatch]);

  return (
    <>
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
            maxWidth: 720,
            width: "100%",
            maxHeight: "90vh",
            overflow: "auto",
            padding: 16,
          }}
        >
          <h3>{area.name}</h3>

          {detail ? (
            <>
              <p>
                총 {detail.total}건
                {detail.last_caught_at
                  ? ` · 최근 ${detail.last_caught_at}`
                  : ""}
                {detail.max_length_cm != null
                  ? ` · 최대 ${detail.max_length_cm}cm`
                  : ""}
              </p>
              {detail.species.length > 0 && (
                <p className="muted">
                  어종별:{" "}
                  {detail.species
                    .map((s) => `${s.name} ${s.count}건`)
                    .join(" · ")}
                </p>
              )}
            </>
          ) : (
            <p>불러오는 중...</p>
          )}

          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}

          {items.length === 0 ? (
            <p>이 구역의 기록이 없습니다.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                gap: 12,
                margin: "12px 0",
              }}
            >
              {items.map((item) => {
                const cover = item.photos[0];
                const warnings = getWarnings(item);
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedCatch(item)}
                    style={{
                      padding: 0,
                      border: "1px solid #ddd",
                      background: "none",
                      color: "inherit",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover.thumbUrl}
                        alt={item.species_name ?? "조과 사진"}
                        style={{
                          width: "100%",
                          aspectRatio: "1 / 1",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          aspectRatio: "1 / 1",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        사진 없음
                      </div>
                    )}
                    <div style={{ padding: 8 }}>
                      <strong>{item.species_name ?? "어종 미상"}</strong>
                      <div style={{ fontSize: 12 }}>
                        {item.caught_at}
                        {item.length_cm != null ? ` · ${item.length_cm}cm` : ""}
                      </div>
                      {warnings.length > 0 && (
                        <div style={{ fontSize: 12, color: "crimson" }}>
                          {warnings
                            .map((w) =>
                              w.kind === "size" ? "금지체장 미만" : "금어기",
                            )
                            .join(" · ")}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {hasMore && (
            <button className="btn" onClick={() => loadPage(page + 1, false)}>
              더 보기
            </button>
          )}

          <div style={{ marginTop: 12 }}>
            <button className="btn" onClick={onClose}>
              닫기
            </button>
          </div>
        </div>
      </div>

      {selectedCatch && (
        <CatchModal
          key={selectedCatch.id}
          item={selectedCatch}
          readOnly={readOnly}
          onClose={() => setSelectedCatch(null)}
          onDeleted={() => {
            setSelectedCatch(null);
            loadDetail();
            loadPage(1, true);
            onChanged();
          }}
        />
      )}
    </>
  );
}
