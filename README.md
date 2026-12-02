# 개발한입

개발 지식을 읽고 복습하며 이력서 기반 면접을 준비하는 웹 앱입니다.

## 주요 기능

- 카테고리별 학습 콘텐츠 탐색과 검색
- 학습 / 이력서 탭 전환 및 각각의 완료율 관리
- 이력서 기반 면접 질문 167개를 전체 목록에서 검색·북마크로 탐색
- 질문별 이력서 근거, 면접에서 직접 말하는 문단형 답변 예시와 공식 문서
- 학습 완료 표시 및 일괄 변경
- 즐겨찾기 저장과 필터
- 학습 완료 및 즐겨찾기 기기 동기화
- PWA 설치 및 오프라인 학습

학습 기록은 브라우저에 저장됩니다. 동기화 ID를 설정하면 기기 간에 공유할 수 있습니다.

## 로컬 실행

Node.js 22 이상을 권장합니다.

```bash
npm run build
python3 -m http.server 4173 -d dist
```

## 콘텐츠 관리

학습 원본은 `notion_technical_questions_final.txt`입니다. 내용을 검수한 다음 승인하고 빌드합니다.

```bash
npm run content:approve
npm run build
```

`npm run quality`는 승인된 학습 원본과 용어, 이력서 데이터 구조를 검사하고 기록 저장·동기화 호환성 테스트를 실행합니다. 동기화 API 테스트는 Redis 대역을 사용하며 운영 저장소에는 접근하지 않습니다. 자동 검사는 기술적 정확성과 설명 품질에 대한 직접 검수를 대신하지 않습니다.

이력서 콘텐츠는 `resume-content/01-*.mjs`부터 `06-*.mjs`까지 프로젝트별로 관리합니다. 각 질문은 고정 ID, Figma 텍스트 노드와 줄 번호, 질문 유형, 질문, 답변, 선택적인 참고 문서 키를 가집니다. 질문 순서를 바꾸더라도 ID는 유지해야 완료·북마크 기록이 보존됩니다.

`resume-source.json`은 2026-09-28에 읽은 이력서 7페이지의 근거 자료입니다. 임시 작성한 그루모바일·지원 동기와 연락처는 제외했습니다. 빌드에는 이 파일 전체를 복사하지 않고 질문이 참조한 문장만 포함합니다. 기술 설명은 프로젝트 당시의 사용 방식과 현재 공식 문서의 버전 차이를 고려해 검수합니다. 답변은 질문에 바로 답하는 면접 말투로 작성하며, 준비 방법을 지시하거나 별도의 보완 메모를 넣지 않습니다. 사용자 요청에 따라 교육·협업 등 세부 진행 방식에는 맥락에 맞는 가정 예시를 포함하고, 화면 상단에서 답변 예시임을 안내합니다. 근거 없는 성과 수치나 교육 횟수는 추가하지 않습니다.

```bash
npm run resume:build     # 원고와 근거로 resume-content.json 생성
npm run resume:validate  # ID, 근거 연결, 답변, 참고 문서, 제외 대상 검증
npm run build           # 이력서 재생성 + 두 콘텐츠 검증 + dist 생성
```

기존 학습 ID `q-*`와 이력서 ID `resume-*`는 동일한 저장·동기화 형식을 사용하되 각 탭의 집계와 필터는 별도로 동작합니다. 새 이력서 파일도 PWA 오프라인 캐시에 포함됩니다.

상세 절차는 [CONTENT_WORKFLOW.md](./CONTENT_WORKFLOW.md)를 참고하세요.

## 기술 구성

Vanilla JavaScript, HTML/CSS, PWA Service Worker, Node.js 빌드 도구, Vercel 배포 및 Redis 기반 동기화 API를 사용합니다. `dist/`와 `.vercel/`은 Git에서 제외됩니다.

## GitHub Pages 추가 배포

main에 푸시하면 `.github/workflows/pages.yml`이 검증·빌드 후 https://taejin-k.github.io/developer-bite/ 에 배포합니다. GitHub Pages 빌드는 하위 경로에 맞게 정적 파일 경로와 PWA 시작 경로를 변경합니다. 기존 Vercel 배포는 그대로 유지하며, GitHub Pages의 기기 간 동기화는 Vercel API를 호출합니다. Vercel 접속이 차단된 네트워크에서는 학습과 기기 내 저장은 가능하지만 동기화는 실패할 수 있습니다. 주소별 브라우저 저장소는 별개이므로 기존 기록을 가져오려면 같은 동기화 ID를 사용해야 합니다.
