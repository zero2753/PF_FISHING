"use client";

import { useCallback, useEffect, useState } from "react";
import type { CatchItem, SpeciesOption } from "@/lib/types";
import CatchForm from "./CatchForm";
import CatchModal from "./CatchModal";
import { getWarnings } from "@/lib/regulation";

export default function CatchesView() {
  const [items, setItems] = useState<CatchItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [species, setSpecies] = useState<SpeciesOption[]>([]);
  const [readOnly, setReadOnly] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<CatchItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState(""); // "" = 전체, "3" = 3번 어종, "unknown" = 어종 미상

  const loadPage = useCallback(
    async (p: number, replace: boolean, f: string) => {
      try {
        const qs = new URLSearchParams({ page: String(p) });
        if (f) qs.set("species", f);
        const res = await fetch(`/api/catches?${qs}`);
        if (!res.ok) {
          setError("목록을 불러오지 못했습니다");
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
    [],
  );

  const closeModal = useCallback(() => setSelected(null), []);

  useEffect(() => {
    loadPage(1, true, "");
    fetch("/api/species")
      .then((r) => r.json())
      .then((rows) => setSpecies(Array.isArray(rows) ? rows : []))
      .catch(() => {});
    fetch("/api/config")
      .then((r) => r.json())
      .then((c) => setReadOnly(Boolean(c.readOnly)))
      .catch(() => setReadOnly(true)); // 확인 실패 시 안전하게 조회 전용
  }, [loadPage]);

  if (readOnly === null) return <p>불러오는 중...</p>;

  return (
    <div
      style={{
        padding: 30,
        maxWidth: 1400,
        margin: "30px auto",
        border: "1px solid #6e6e6e",
        borderRadius: 8,
        background: "rgba(255, 255, 255, 0.9)",
        display: "flex",
        flexDirection: "row",
        gap: 50,
      }}
    >
      {/* {readOnly ? (
        <p>현재 조회 전용 모드입니다.</p>
      ) : (
        <CatchForm
          species={species}
          onCreated={() => loadPage(1, true, filter)}
        />
      )} */}
      <CatchForm
        species={species}
        readOnly={readOnly}
        onCreated={() => loadPage(1, true, filter)}
      />

      {error && (
        <p role="alert" style={{ color: "crimson" }}>
          {error}
        </p>
      )}
      <div>
        <label className="field" style={{ maxWidth: 240, marginBottom: 16 }}>
          어종 필터
          <select
            value={filter}
            onChange={(e) => {
              const v = e.target.value;
              setFilter(v);
              loadPage(1, true, v);
            }}
          >
            <option value="">전체</option>
            {species.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
            <option value="unknown">어종 미상</option>
          </select>
        </label>

        {items.length === 0 ? (
          <p>아직 기록이 없습니다.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
              gap: 12,
              width: 950,
            }}
          >
            {items.map((item) => {
              const cover = item.photos[0];
              const warnings = getWarnings(item);
              return (
                <button
                  key={item.id}
                  onClick={() => setSelected(item)}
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
                      {item.photos.length > 1
                        ? ` · 사진 ${item.photos.length}장`
                        : ""}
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
      </div>

      {hasMore && (
        <button
          onClick={() => loadPage(page + 1, false, filter)}
          style={{ marginTop: 16 }}
        >
          더 보기
        </button>
      )}

      {selected && (
        <CatchModal
          key={selected.id}
          item={selected}
          readOnly={readOnly}
          onClose={closeModal}
          onDeleted={() => {
            setSelected(null);
            loadPage(1, true, filter);
          }}
        />
      )}
    </div>
  );
}
