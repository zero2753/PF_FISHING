"use client";

import { useCallback, useEffect, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  AllCommunityModule,
  ModuleRegistry,
  type CellValueChangedEvent,
  type ColDef,
  type ValueParserParams,
} from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule]);

type Species = {
  id: number;
  name: string;
  closed_start: string | null;
  closed_end: string | null;
  min_length_cm: number | null;
  length_type: string | null;
  notes: string | null;
};

// 빈 칸이면 null로 바꿔서 서버에 보냄
const toNullableText = (p: ValueParserParams) => {
  const v = typeof p.newValue === "string" ? p.newValue.trim() : p.newValue;
  return v === "" || v == null ? null : v;
};

const toNullableNumber = (p: ValueParserParams) => {
  if (p.newValue === "" || p.newValue == null) return null;
  const n = Number(p.newValue);
  return Number.isNaN(n) ? p.oldValue : n; // 숫자가 아니면 원래 값 유지
};

const columnDefs: ColDef<Species>[] = [
  {
    field: "id",
    headerName: "ID",
    editable: false,
    maxWidth: 90,
  },
  { field: "name", headerName: "어종명", maxWidth: 220 },
  {
    field: "closed_start",
    headerName: "금어기 시작(MM-DD)",
    valueParser: toNullableText,
    // 가로 길이 설정
    maxWidth: 220,
  },
  {
    field: "closed_end",
    headerName: "금어기 종료 (MM-DD)",
    valueParser: toNullableText,
    maxWidth: 220,
  },
  {
    field: "min_length_cm",
    headerName: "금지체장(cm)",
    valueParser: toNullableNumber,
    filter: "agNumberColumnFilter",
  },
  {
    field: "length_type",
    headerName: "측정 기준",
    valueParser: toNullableText,
  },
  {
    field: "notes",
    headerName: "비고",
    valueParser: toNullableText,
  },
];

export default function SpeciesGrid() {
  const [rows, setRows] = useState<Species[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/species");
    setRows(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onCellValueChanged = useCallback(
    async (e: CellValueChangedEvent<Species>) => {
      const field = e.colDef.field;
      if (!field || !e.data) return;

      try {
        const res = await fetch(`/api/species/${e.data.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ [field]: e.newValue }),
        });
        if (res.ok) {
          setMessage(null);
          return;
        }
        const err = await res.json().catch(() => ({}));
        setMessage(err.error ?? "저장에 실패했습니다");
      } catch {
        setMessage("서버에 연결할 수 없습니다");
      }
      await load(); // 실패하면 서버의 값으로 되돌림
    },
    [load],
  );

  return (
    <div>
      {message && (
        <p role="alert" style={{ color: "crimson" }}>
          {message}
        </p>
      )}
      <div style={{ height: 700, marginTop: 20 }} className="ag-theme-alpine">
        <AgGridReact<Species>
          rowData={rows}
          columnDefs={columnDefs}
          defaultColDef={{
            flex: 1,
            minWidth: 120,
            filter: true,
            editable: true,
          }}
          getRowId={(p) => String(p.data.id)}
          onCellValueChanged={onCellValueChanged}
        />
      </div>
    </div>
  );
}
