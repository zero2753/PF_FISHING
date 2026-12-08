export default function Home() {
  const toolList = [
    { name: "Next.js", description: "React 기반의 프레임워크" },
    { name: "AWS", description: "클라우드 컴퓨팅 플랫폼" },
    { name: "Docker", description: "컨테이너화 플랫폼" },
    { name: "MySQL", description: "관계형 데이터베이스 관리 시스템" },
    { name: "TypeScript", description: "정적 타입을 지원하는 JavaScript" },
    { name: "Tailwind CSS", description: "유틸리티 퍼스트 CSS 프레임워크" },
    { name: "Web GUI", description: "GUI 개발 프레임워크" },
    { name: "Aggrid", description: "데이터 그리드 컴포넌트" },
  ];

  return (
    <main style={{ padding: 30, marginTop: 90, marginLeft: 50 }}>
      <div>
        <h1
          className="position-absolute top-50 start-50 translate-middle"
          style={{
            marginBottom: 16,
            fontFamily: "Arial",
            fontSize: 60,
            fontWeight: "bold",
          }}
        >
          낚시를 주제로 한 <br></br> <span>Full-Stack</span> 포트폴리오 홈페이지
        </h1>
        <p>
          이 페이지는 낚시 기록을 관리하기 위한 개인 포트폴리오 프로젝트입니다
        </p>
        <p>
          조과 기록을 추가하고, 어종 정보를 확인하며, 지도에서 조과 위치를
          시각화할 수 있습니다
        </p>
      </div>
      <div
        style={{
          marginTop: 50,
        }}
      >
        {/* <p>작업툴</p> */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 20,
            alignItems: "center",
          }}
        >
          <h2
            className="font_box"
            style={{
              fontSize: 25,
              backgroundColor: "#14213d",
              color: "#fff",
            }}
          >
            작 업 툴
          </h2>
          {toolList.map((tool, index) => (
            <div className="font_box" key={index + 1}>
              <h3>{tool.name}</h3>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
