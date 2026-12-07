import SpeciesGrid from "@/components/SpeciesGrid";

export const metadata = { title: "어종정보" }; // 브라우저 탭 제목

export default function SpeciesPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>어종정보(Ag-Grid)</h1>
      <p>
        데이터 관리(TABLE) 라이브러리인 ag-Grid를 사용하여 어종 정보를
        관리합니다. 다양한 필터링 및 정렬 기능을 제공하며, 직접 데이터를 수정할
        수 있습니다. 데이터는 서버와 연동되어 실시간으로 업데이트됩니다.
      </p>
      <SpeciesGrid />
    </main>
  );
}
