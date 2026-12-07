import AreaMap from "@/components/AreaMap";

export const metadata = { title: "조과 지도" };

export default function MapPage() {
  return (
    <main className="page">
      <h1>조과 지도</h1>
      <p>
        조과 지역을 GUI 라이브러리를 사용하여 시각화합니다.동서남북의 위도
        경도를 활용하여 지역을 표시합니다.
        <br />
        지도는 Leaflet 라이브러리를 사용하여 구현되었으며, OpenStreetMap의
        타일을 기반으로 합니다. <br /> 사용자는 지도에서 특정 지역을 클릭하여
        조과 정보를 확인할 수 있습니다.
      </p>
      <AreaMap />
    </main>
  );
}
