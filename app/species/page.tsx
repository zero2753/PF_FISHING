import SpeciesGrid from '@/components/SpeciesGrid';

export const metadata = { title: '어종정보' }; // 브라우저 탭 제목

export default function SpeciesPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1>어종정보</h1>
      <SpeciesGrid />
    </main>
  );
}