"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Area } from "@/lib/types";
import AreaModal from "./AreaModal";

type LeafletModule = typeof import("leaflet");

function buildTooltip(a: Area) {
  const box = document.createElement("div");
  const lines = [a.name, `기록 ${a.catch_count}건`];
  if (a.last_caught_at) lines.push(`최근 ${a.last_caught_at}`);
  if (a.max_length_cm != null) lines.push(`최대 ${a.max_length_cm}cm`);
  lines.forEach((text, i) => {
    const row = document.createElement("div");
    row.textContent = text;
    if (i === 0) row.style.fontWeight = "700";
    box.appendChild(row);
  });
  return box;
}

export default function AreaMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const fittedRef = useRef(false);
  const pickModeRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [areas, setAreas] = useState<Area[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Area | null>(null);
  const [pickMode, setPickMode] = useState(false);
  const [readOnly, setReadOnly] = useState(true);

  const loadAreas = useCallback(async () => {
    try {
      const res = await fetch("/api/areas");
      if (!res.ok) throw new Error();
      setAreas(await res.json());
      setError(null);
    } catch {
      setError("구역을 불러오지 못했습니다");
    }
  }, []);

  // 구역 데이터와 읽기 전용 여부 불러오기
  useEffect(() => {
    loadAreas();
    fetch("/api/config")
      .then((r) => r.json())
      .then((c) => setReadOnly(Boolean(c.readOnly)))
      .catch(() => setReadOnly(true));
  }, [loadAreas]);

  // 1) 지도 만들기 (한 번만)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let cancelled = false;

    (async () => {
      const L: LeafletModule = await import("leaflet");
      if (cancelled) return;

      const map = L.map(el).setView([36.38, 127.53], 12);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 15,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);

      // 좌표 찾기 모드일 때만 클릭한 위치의 위도·경도를 보여줌
      map.on("click", (e) => {
        if (!pickModeRef.current) return;
        const { lat, lng } = e.latlng;
        L.popup()
          .setLatLng(e.latlng)
          .setContent(`위도, 경도<br>${lat.toFixed(6)}, ${lng.toFixed(6)}`)
          .openOn(map);
      });

      leafletRef.current = L;
      mapRef.current = map;
      setReady(true);
    })();

    return () => {
      cancelled = true;
      const map = mapRef.current;
      if (map) {
        map.stop();
        map.remove();
      }
      mapRef.current = null;
      layerRef.current = null;
      leafletRef.current = null;
      fittedRef.current = false;
      setReady(false);
    };
  }, []);

  // 2) 구역 데이터가 바뀔 때마다 사각형만 다시 그리기
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer || areas === null) return;

    layer.clearLayers();
    const max = Math.max(1, ...areas.map((a) => a.catch_count));
    const bounds = L.latLngBounds([]);

    for (const a of areas) {
      const corners: [[number, number], [number, number]] = [
        [a.south, a.west],
        [a.north, a.east],
      ];
      const rect = L.rectangle(corners, {
        color: "#1565c0",
        weight: 2,
        fillColor: "#1565c0",
        fillOpacity: 0.1 + 0.5 * (a.catch_count / max),
        bubblingMouseEvents: false,
      });
      rect.bindTooltip(buildTooltip(a));
      rect.on("click", () => setSelected(a));
      rect.addTo(layer);
      bounds.extend(corners);
    }

    if (!fittedRef.current && areas.length > 0) {
      map.fitBounds(bounds, { padding: [24, 24], animate: false });
      fittedRef.current = true;
    }
  }, [areas, ready]);

  return (
    <div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {areas === null && !error && <p>불러오는 중...</p>}

      {/* <label style={{ display: "inline-flex", gap: 6, marginBottom: 8 }}>
        <input
          type="checkbox"
          checked={pickMode}
          onChange={(e) => {
            setPickMode(e.target.checked);
            pickModeRef.current = e.target.checked;
          }}
        />
        좌표 찾기 모드 (지도를 클릭하면 위도·경도 표시)
      </label> */}

      <div
        ref={containerRef}
        style={{ width: 900, height: 680, isolation: "isolate" }}
      />

      {selected && (
        <AreaModal
          key={selected.id}
          area={selected}
          readOnly={readOnly}
          onClose={() => setSelected(null)}
          onChanged={loadAreas}
        />
      )}
    </div>
  );
}
