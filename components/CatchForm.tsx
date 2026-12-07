"use client";

import { useState, type FormEvent } from "react";
import type { SpeciesOption } from "@/lib/types";

const MAX_FILES = 10;
const MAX_BYTES = 10 * 1024 * 1024;

const today = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD

export default function CatchForm({
  species,
  onCreated,
  readOnly,
}: {
  species: SpeciesOption[];
  onCreated: () => void;
  readOnly: boolean;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget; // await 뒤에는 null이 되므로 미리 보관
    const data = new FormData(formEl);

    const photos = data
      .getAll("photos")
      .filter((f): f is File => f instanceof File && f.size > 0);
    if (photos.length > MAX_FILES) {
      setError(`사진은 최대 ${MAX_FILES}장까지 올릴 수 있습니다`);
      return;
    }
    if (photos.some((f) => f.size > MAX_BYTES)) {
      setError("사진 한 장은 10MB 이하여야 합니다");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/catches", { method: "POST", body: data });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setError(err.error ?? "저장에 실패했습니다");
        return;
      }
      formEl.reset();
      onCreated();
    } catch {
      setError("서버에 연결할 수 없습니다");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="form">
      <label className="field">
        잡은 날1
        <input
          type="date"
          name="caught_at"
          defaultValue={today()}
          required
          disabled={readOnly}
        />
      </label>
      <label className="field">
        어종
        <select name="species_id" defaultValue="" disabled={readOnly}>
          <option value="">(모름)</option>
          {species.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        크기(cm)
        <input
          type="number"
          name="length_cm"
          step="0.1"
          min="0"
          max="999.9"
          disabled={readOnly}
        />
      </label>
      <label className="field">
        장소
        <input
          type="text"
          name="location"
          maxLength={100}
          disabled={readOnly}
        />
      </label>
      <label className="field">
        메모
        <textarea name="memo" maxLength={2000} rows={3} disabled={readOnly} />
      </label>
      <label className="field">
        사진 (최대 10장, 장당 10MB)
        <input
          type="file"
          name="photos"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={readOnly}
        />
      </label>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {readOnly ? (
        <p style={{ color: "crimson" }}>
          현재 조회 전용 모드입니다.
          <br />
          저장버튼은 비활성화되어 있습니다.
        </p>
      ) : (
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "저장 중..." : "기록 저장"}
        </button>
      )}
    </form>
  );
}
