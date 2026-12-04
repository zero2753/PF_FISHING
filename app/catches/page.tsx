import CatchesView from '@/components/CatchesView';

export const metadata = { title: '조과 기록' };

export default function CatchesPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 16, fontFamily: 'Arial', fontSize: 24, fontWeight: 'bold' }}>조과 기록</h1>
      <CatchesView />
    </main>
  );
}