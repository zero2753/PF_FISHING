import CatchesView from "@/components/CatchesView";

export const metadata = { title: "조과 기록" };

export default function CatchesPage() {
  return (
    <main style={{ padding: 24 }}>
      <h1
        style={{
          marginBottom: 16,
          fontFamily: "Arial",
          // fontSize: 30,
          fontWeight: "bold",
        }}
      >
        조과 기록(Form)
      </h1>
      <p>
        조과 기록을 관리 하기 위해 웹에서 form을 작성하고, 이미지를 추가하여
        서버에 전송 후 데이터베이스에 저장합니다.
      </p>
      <CatchesView />
    </main>
  );
}
