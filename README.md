# Solar Portfolio V.05 — Pages CMS

## 로컬 확인
JSON을 읽으므로 index.html 더블클릭 대신 로컬 서버를 사용합니다. 폴더에서 터미널을 열고 `python -m http.server 8000` (Windows에서 필요하면 `py -m http.server 8000`) 실행 후 http://localhost:8000 접속. VS Code Live Server도 가능.

## GitHub Pages
압축 내부 폴더의 **모든 파일**을 공개 저장소 루트에 올립니다. `.pages.yml`, `.nojekyll`, `assets/uploads/.gitkeep` 같은 숨김 파일 포함. Settings → Pages → Deploy from a branch → main / root → Save.

## Pages CMS
https://app.pagescms.org/ 에서 GitHub 로그인, 해당 저장소 접근 권한 승인 후 main 브랜치를 선택합니다. `.pages.yml`이 편집 메뉴를 정의합니다. 소개 · CV · 연락처와 프로젝트 관리에서 한영 텍스트, 사진, CV PDF 및 이력을 수정하고 저장합니다. 저장하면 GitHub 커밋으로 반영되며 Pages 재배포 후 공개됩니다. 실제 계정 연결은 사용자가 진행해야 합니다.

프로젝트 추가: 프로젝트 목록에서 항목을 추가하고 고유 ID(영문 소문자/숫자/하이픈, 중복 금지), 분류, 제목, 연도, 이미지, 자유 구성 본문 블록을 입력합니다. ID는 URL에 사용되므로 공개 후 변경하지 마세요. 신규 상세 페이지는 자동으로 projects/index.html?id=ID 를 사용합니다. 기존 네 개 주소도 유지됩니다. 이미지와 PDF는 assets/uploads에 저장됩니다.

콘텐츠: content/profile.json, content/projects.json. 디자인: style.css. 태양 및 위성 인터랙션: main.js 하단. CMS 저장소에는 공개할 자료만 올리세요. CMS에서 실제 저장 및 배포 연결은 아직 검증하지 않았습니다.

## V.05 블록 편집
프로젝트 관리 → 프로젝트 목록 → 자유 구성 본문 또는 소개 · CV · 연락처 → 자유 구성 본문에서 블록 추가, 삭제, 순서 변경이 가능합니다. 텍스트/소제목, 단일 사진, 갤러리, YouTube URL, PDF/첨부, 외부 링크, 인용문, 구분선을 지원합니다. 한영 필드는 각각 편집하며 비어 있으면 다른 언어로 대체됩니다. 본문이 없는 블록은 공개 화면에서 생략됩니다(소제목만 입력된 경우 제목 표시). 프로젝트 ID는 중복 없이 유지하세요. 메인 메뉴와 CV 표 및 프로젝트 대표 이미지/제목은 기존 고정 구조입니다. GitHub Pages 및 CMS 실제 계정 연결은 별도로 필요합니다. V.04에서 업데이트할 때는 먼저 저장소를 백업하세요. 이미 CMS에 입력한 콘텐츠가 있다면 JSON을 덮어쓰지 말고 마이그레이션해야 합니다.
