# 5단원 개념 정리 (theory_quiz 기출 12문항 기반)

## 출제 횟수 요약

이 단원은 웹/데이터 교환 기술 용어가 대부분 1회씩만 나오고, AJAX만 반복 출제돼요. 카테고리로 묶을 만큼 성격이 겹치는 개념이 적어서 세부 개념만 정리했어요.

| 개념 | 출제 횟수 |
|---|---|
| AJAX | 3 |
| EAI (개념 1 + 유형 1) | 2 |
| XML | 1 |
| JSON | 1 |
| 프로토콜 3요소 | 1 |
| SOAP | 1 |
| Linked Open Data | 1 |
| 블록체인 | 1 |
| WSDL | 1 |

## 개념 설명

- **AJAX(Asynchronous JavaScript And XML)** (3회): 클라이언트와 웹서버 간 XML(또는 JSON) 데이터를 비동기로 통신하는 기법. 웹 페이지 전체를 새로고침하지 않고 필요한 일부 콘텐츠만 갱신 — HTML만으로 구현하기 어려운 동적 기능을 가능하게 함. Google Map 등에서 사용된 기술 기반.
- **EAI(Enterprise Application Integration)** (2회): 기업 내 서로 다른 플랫폼·애플리케이션 간 정보를 전달·연계·통합하는 솔루션. 구축 유형: Point-to-Point, Hub & Spoke, Message Bus, Hybrid.
- **XML** (1회): 웹브라우저 간 HTML 문법 비호환 문제와 SGML의 복잡함을 해결하기 위해 개발된 다목적 마크업 언어.
- **JSON** (1회): 속성-값 쌍(attribute-value pairs)으로 이루어진 데이터 오브젝트 전달용 개방형 표준 포맷. AJAX에서 많이 사용되며 XML을 대체하는 주요 데이터 포맷. 언어 독립형.
- **프로토콜 구성 3요소** (1회): 구문(Syntax), 의미(Semantics), 타이밍(Timing).
- **SOAP(Simple Object Access Protocol)** (1회): HTTP 등의 프로토콜을 이용해 XML 기반 메시지를 교환하는 프로토콜. Envelope-Header-Body 3요소로 구성. 유사 기능의 RESTful로 대체 가능.
- **Linked Open Data** (1회): 전세계 오픈된 정보를 하나로 묶는 방식. Linked data와 Open data의 합성어. URI를 사용하며 RESTful/시맨틱 웹에 속하는 기술.
- **블록체인** (1회): 분산 컴퓨팅 기술 기반의 데이터 위변조 방지 기술. P2P 방식으로 소규모 데이터들을 '블록' 단위로 연결한 분산 저장 환경에 데이터를 저장 — 임의 수정 불가, 변경 결과는 누구나 열람 가능.
- **WSDL** (1회): 웹 서비스명, 제공 위치, 메시지 포맷, 프로토콜 정보 등 웹 서비스에 대한 상세 정보가 기술된 XML 형식의 언어.

## ⚠ 애매하거나 확인이 필요해 보이는 부분
- 특별히 질문-답이 안 맞거나 이상해 보이는 문항은 없었어요.

---
### 참고
- 원본 문항: `theory_quiz` 테이블, `theory_id = "05"`, 총 12문항 (2020~2025 기출)
- 재추출: `python3 scripts/extract_quiz_by_unit.py 05`
- 출제 횟수는 문항을 직접 읽고 개념별로 분류해서 수동 집계한 것
