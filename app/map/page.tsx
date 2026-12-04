import AreaMap from "@/components/AreaMap";

export const metadata = { title: "조과 지도" };

export default function MapPage() {
  return (
    <main className="page">
      <h1>조과 지도</h1>
      <AreaMap />
    </main>
  );
}
