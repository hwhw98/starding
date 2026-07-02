-- 기존 콘텐츠의 번호(1. 2. 3. ...) 스타일 복원
-- 최근 변경으로 /N. 처럼 슬래시가 있어야만 번호 CSS가 적용되도록 바뀌어서,
-- 기존에 슬래시 없이 써둔 줄 시작 번호들에 전부 / 를 붙여줌 (코드펜스``` 안쪽은 건드리지 않음)
-- 대상: theory_content(이론섹션) 314건, coding_theory(코딩이론) 6건

BEGIN;

UPDATE theory_content SET body = '/1. 스프린트 계획 회의: 단기 일정 수립
/2. 스프린트: 실제 개발 (2~4주)
/3. 일일 스크럼 회의: 매일 15분 진행 점검, 번다운 차트 표시
/4. 스프린트 검토: 요구사항 부합 테스팅
/5. 스프린트 회고: 규칙 준수/개선점 확인 기록' WHERE id = 13;
UPDATE theory_content SET body = '대표 모형 - 스크럼, XP, 칸반, Lean, FDD

4가지 핵심 가치
/1. 프로세스/도구보다 개인과 상호작용
/2. 문서보다 실행되는 SW
/3. 계약보다 고객 협업
/4. 계획보다 변화 반응' WHERE id = 8;
UPDATE theory_content SET body = '/1. 폭포수 모델(Waterfall Model)<small> (=선형 순차적 모델, 고전적 생명주기 모델)
   · 이전 단계로 돌아갈 수 없는 전제, 단계별 산출물 명확, 요구사항 변경 어려움

/2. 프로토타이핑 모델(Prototyping Model)
   · 견본품(Prototype)을 만들어 피드백 반영하며 개발

/3. 나선형 모델(Spiral Model)
   · 보헴 제안. 위험 최소화하며 점진적 개발
   · <small>    4가지 활동: 계획/정의, 위험 분석, 개발, 고객 평가

/4. 반복적 모델(Iteration Model)
   · 병렬 개발 후 통합하거나, 반복 개발로 점차 완성
' WHERE id = 3;
UPDATE theory_content SET body = '/1. PO(제품 책임자): 백로그 작성 주체, 요구사항 의사결정자
/2. SM(스크럼 마스터): 스크럼 가이드 역할 (프로젝트 리더)
/3. DT(개발팀): PO/SM 제외 전원, 제품 개발 수행' WHERE id = 11;
UPDATE theory_content SET body = '원칙
/1. 현대적 기술 적용 
/2. 지속적 품질 검증 
/3. 명확한 기록 유지' WHERE id = 9;
UPDATE theory_content SET body = '/1. 품질: 신뢰도, 성능
/2. 지원: 기술 지원, 주변 기기, 구축 비용' WHERE id = 21;
UPDATE theory_content SET body = '/1. 릴리즈 계획 수립: 완료 시점 일정
/2. 이터레이션: 실제 개발 (1~3주)
/3. 승인 검사: 부분 완료 제품 테스트
/4. 소규모 릴리즈: 규모 축소로 유연 대응' WHERE id = 17;
UPDATE theory_content SET body = '1단계
/1. 구성 현황: 기간/지원 업무 구분
/2. 기능 현황: 주요/하부/세부 기능 계층형 표시
/3. 인터페이스: 데이터 종류/형식/프로토콜/연계유형/주기 명시

2단계
/4. 아키텍처 구성: 계층별 구성도 작성
/5. SW 구성: 제품명/용도/라이선스 명시

3단계
/6. HW 구성: 서버 사양/수량/이중화 명시
/7. 네트워크 구성: 서버 위치/연결 구성도 작성' WHERE id = 19;
UPDATE theory_content SET body = '/1. 용기: 빠르게 개발
/2. 단순성: 필요한 것만
/3. 의사소통: 개발자-관리자-고객 소통
/4. 피드백: 빠른 피드백
/5. 존중: 팀원 간 상호 존중' WHERE id = 15;
UPDATE theory_content SET body = '7원칙
/1. 낭비 제거 
/2. 품질 내재화 
/3. 지식 창출 
/4. 늦은 확정 
/5. 빠른 인도 
/6. 사람 존중 
/7. 전체 최적화' WHERE id = 18;
UPDATE theory_content SET body = '/1. 성능: 가용성, 성능, 상호 호환성
/2. 지원 : 기술 지원, 구축 비용' WHERE id = 23;
UPDATE theory_content SET body = '/1. 도출: 이해관계자 식별 (인터뷰/브레인스토밍/델파이/롤플레잉/워크숍/설문)
/2. 분석: 분류→개념모델링→할당→협상→분석
/3. 명세: 정형화된 형태로 작성
/4. 확인: 부합/완전성 검증' WHERE id = 32;
UPDATE theory_content SET body = '/1. 협상: 구현 가능 기능 협상
/2. 기준선: 베이스라인 설정 (CCB: 형상관리 방침/산출물 검토 조직)
/3. 변경관리: 형상통제 위원회 운영
/4. 확인/검증' WHERE id = 33;
UPDATE theory_content SET body = '/1. 분류: 기능적 vs 비기능적
/2. 개념 모델링: UML로 개념적 표현
/3. 할당: 아키텍처 구성요소 식별
/4. 협상: 충돌 시 합의, 우선순위
/5. 정형 분석: 수학적 기호로 표현' WHERE id = 35;
UPDATE theory_content SET body = '기호 4가지
/1. 프로세스: 자료 변환 (원형/둥근 사각형)
/2. 자료 흐름: 이동 (화살표)
/3. 자료 저장소 (평행선)
/4. 단말: 외부 개체 (사각형)' WHERE id = 41;
UPDATE theory_content SET body = '/1. 비정형: 자연어 기반 (FSM, Decision Table, ER모델링, State Chart 등)
/2. 정형: 수학적 표기 (VDM, Z, Petri-net, CSP 등)' WHERE id = 37;
UPDATE theory_content SET body = '/1. 명확성: 하나의 의미만
/2. 완전성: 모든 요구사항 포함
/3. 검증 가능성: 달성 정도 확인 가능
/4. 일관성: 모순 없음
/5. 수정 용이성
/6. 개발 후 이용성
/7. 추적 가능성' WHERE id = 38;
UPDATE theory_content SET body = '/1. 정형 기술 검토(TCR): 동료 검토/워크스루/인스펙션
/2. 프로토타이핑
/3. 테스트 케이스
/4. CASE 도구
/5. 베이스라인 검증
/6. RTM(요구사항 추적표): 개발단계별 산출물 변경 확인 문서' WHERE id = 39;
UPDATE theory_content SET body = '/1. SADT: SoftTech사, 블록 다이어그램
/2. SREM(=RSL/REVS): TRW사, 실시간 처리 SW
/3. PSL/PSA: 미시간대, 문제 기술 언어+분석기
/4. TAGS: 전 과정 통합 자동화 도구' WHERE id = 43;
UPDATE theory_content SET body = '/1. 가시화 언어
/2. 구축 언어: UML→소스코드 변환
/3. 명세화 언어
/4. 문서화 언어' WHERE id = 46;
UPDATE theory_content SET body = '/1. 사물(Things): 구조(클래스/유스케이스/컴포넌트/노드), 행동(상호작용/상태머신), 그룹(패키지), 주해(노트)
/2. 관계(Relationships): 사물 간 연관성
/3. 다이어그램(Diagram): 도형 표현' WHERE id = 47;
UPDATE theory_content SET body = '/1. 개발 단계 (CMM L3): 도분명확 - 요구사항 분석
/2. 관리 단계 (CMM L2): 협기변확 - 요구사항 만족 확인' WHERE id = 31;
UPDATE theory_content SET body = '/1. 클래스: 속성/연산/관계
/2. 객체: 객체 간 관계
/3. 컴포넌트: 컴포넌트 간 관계 *구현 단계
/4. 배치: 물리적 위치 *구현 단계
/5. 복합체 구조: 내부 표현
/6. 패키지: 패키지 간 관계' WHERE id = 51;
UPDATE theory_content SET body = '/1. 계층화: 계층 구분, 마주보는 계층만 상호작용 (ex. OSI)
/2. 클라이언트-서버: 1서버+N클라이언트
/3. 파이프-필터: 데이터 스트림 순차 처리 (ex. Unix Shell)
/4. 브로커: 적합한 컴포넌트 연결
/5. MVC: 모델(기능/데이터)+뷰(표시)+컨트롤러(입력), 대화형 앱에 적합' WHERE id = 55;
UPDATE theory_content SET body = '/1. SAAM: 변경 용이성/기능성, 초보 사용 가능
/2. ATAM: SAAM 계승+품질 속성 평가
/3. CBAM: ATAM+경제성
/4. ADR: 응집도 평가
/5. ARID: ATAM+ADR, 특정 부분 평가' WHERE id = 56;
UPDATE theory_content SET body = '/1. 패턴 이름 2. 문제/배경 3. 솔루션 4. 사례 5. 결과 6. 샘플코드' WHERE id = 58;
UPDATE theory_content SET body = '/1. 미디에이터: 중재자로 의존성 감소
/2. 인터프리터: 언어 구문 해석
/3. 템플릿 메소드: 상위 정의, 하위 구체화 (cf. 팩토리: 상위 정의, 하위 생성)
/4. 옵서버: 상태 변화 시 의존 객체에 전달
/5. 비지터: 처리 기능 분리, 클래스 방문 수행
/6. 커맨드: 요청 캡슐화, 맞는 서브 실행
/7. 이터레이터: 내부 노출 없이 순차 접근
/8. 체인 오브 리스폰서빌리티: 처리 못하면 다음 객체로
/9. 스테이트: 상태 캡슐화, 상태별 다른 동작
/10. 스트래티지: 알고리즘 캡슐화, 전략 선택
/11. 메멘토: 특정 시점 상태 저장/복원' WHERE id = 62;
UPDATE theory_content SET body = '/1. 생성 패턴 (5개)
/2. 구조 패턴 (7개)
/3. 행위 패턴 (11개)' WHERE id = 59;
UPDATE theory_content SET body = '/1. 구조적: 분할-정복, 나씨-슈나이더만 차트
/2. 정보공학: 정보 시스템 절차 체계화 (대형)
/3. 객체지향: 객체 단위 설계
/4. 컴포넌트 기반: 컴포넌트 조립
/5. 애자일: 사람 우선, 변화 유연
/6. 제품 계열: 공통 기능 정의 (임베디드 유용)' WHERE id = 63;
UPDATE theory_content SET body = '/1. 퍼싸드: 복잡 시스템에 단순 인터페이스
/2. 플라이웨이트: 객체 공유로 메모리 절약
/3. 컴포지트: 트리 구조, 복합/단일 동일 취급
/4. 프록시: 대리인이 대신 접근
/5. 브리지: 추상-구현 분리, 결합도 낮춤
/6. 어댑터: 비호환 인터페이스 변환
/7. 데코레이터: 객체 결합으로 기능 확장' WHERE id = 61;
UPDATE theory_content SET body = '/1. 시퀀스: 시간 중심 메시지 흐름 (생명선:---, 실행:[])
/2. 유스케이스: 사용자 시점
/3. 커뮤니케이션: 객체 간 메시지+상호작용
/4. 활동: 처리 순서 (●시작, ◉종료, 조건/병합/포크 노드)
/5. 상태: 상태/변화 (●시작, ◉종료, 전이/조건/이벤트)
/6. 타이밍: 상태 변화+시간 제약' WHERE id = 52;
UPDATE theory_content SET body = '/1. 유스케이스 뷰: 도출/검증
/2. 논리 뷰: 기능적 요구사항
/3. 프로세스 뷰: 비기능적 속성/자원
/4. 구조 뷰: SW 모듈 구성
/5. 배치 뷰: 물리적 배치' WHERE id = 54;
UPDATE theory_content SET body = '/1. public(+): 외부 모든 클래스
/2. protected(#): 동일 패키지+하위
/3. default(~): 자바 전용, 동일 패키지/파생
/4. private(-): 같은 클래스만' WHERE id = 50;
UPDATE theory_content SET body = '/1. 로그 검증: 추출/전환/적재 로그 검증
/2. 기본 항목 검증: 별도 요청 항목 검증
/3. 응용 프로그램 검증: 응용 프로그램 통한 정합성 검증
/4. 응용 데이터 검증: 업무 규칙 기준 정합성 검증
/5. 값 검증: 합계/범위/속성 변경 값 검증' WHERE id = 79;
UPDATE theory_content SET body = '<label>기능 증대 요인</label>
/1. 자료 입력
/2. 정보 출력
/3. 명령어
/4. 데이터 파일
/5. 외부 루틴 인터페이스' WHERE id = 69;
UPDATE theory_content SET body = '/1. 추출: 원천 데이터 정합성 (로그 검증)
/2. 전환: 매핑 정의서 반영 확인 (로그 검증)
/3. DB 적재: 오류/누락 확인 (로그+기본 항목)
/4. 완료 후: 추가 정합성 검증 (응용 프로그램+데이터)' WHERE id = 80;
UPDATE theory_content SET body = '/1. 외부 스키마: 개인별 필요한 논리적 구조
/2. 개념 스키마: 전체 논리적 구조 (하나만 존재)
/3. 내부 스키마: 물리적 저장 구조 (레코드 형식/순서)' WHERE id = 88;
UPDATE theory_content SET body = '<label>5단계</label>
/1. 초기: 프로세스 없음, 작업자 능력 의존
/2. 관리: 규칙화된 프로세스
/3. 정의: 표준화된 프로세스
/4. 정량적 관리: 정량적 관리/통제
/5. 최적화: 지속적 프로세스 개선' WHERE id = 72;
UPDATE theory_content SET body = '/1. 품질 분석: 원천/목적 데이터 정합성 확인
/2. 오류 측정: 정상/오류 수 측정, 오류 관리 목록 작성
/3. 오류 정제: 원천 데이터 정의 또는 전환 프로그램 수정' WHERE id = 81;
UPDATE theory_content SET body = '/1. Open: 보고만 됨
/2. Assigned: 개발자에게 전달
/3. Fixed: 수정 완료
/4. Closed: 재테스트 후 오류 없음
/5. Deferred: 수정 연기
/6. Classified: 오류가 아님 확인' WHERE id = 82;
UPDATE theory_content SET body = '/1. 일관성: 조작 후 데이터 불변
/2. 회복성: 장애 시 복구
/3. 무결성: 서로 다른 데이터 저장 방지
/4. 효율성: 응답/저장 최적화
/5. 보안성: 불법 노출/변경 보호' WHERE id = 86;
UPDATE theory_content SET body = '/1. 실시간 접근성: 쿼리에 즉시 응답
/2. 계속적 변화: 삽입/삭제/갱신으로 최신 유지
/3. 동시 공용: 다수 사용자 이용
/4. 내용 참조: 요구 내용으로 참조' WHERE id = 84;
UPDATE theory_content SET body = '/1. 파일 시스템: DB 전 단계
/2. RDBMS: 관계형 모델 기반
/3. HDBMS: 상하 종속 계층 모델
/4. NDBMS: 망상 형태 모델' WHERE id = 87;
UPDATE theory_content SET body = '<label>필수 기능</label>
/1. 정의: 데이터 형/구조/제약조건 명시
/2. 조작: 검색/갱신/삽입/삭제 인터페이스 제공
/3. 제어: 무결성/보안/권한/병행 제어' WHERE id = 85;
UPDATE theory_content SET body = '/1. CPM: 임계 경로(가장 긴 경로) 계산
/2. CCPM: CPM+자원 제약 고려
/3. PERT: 낙관/중관/비관 3점 추정, 경험 없는 프로젝트용' WHERE id = 70;
UPDATE theory_content SET body = '<label>6단계</label>
/1. 불완전
/2. 수행(목적 달성)
/3. 관리(산출물 인도)
/4. 확립(공학 원칙 기반)
/5. 예측(양적 측정)
/6. 최적화(지속 개선)' WHERE id = 73;
UPDATE theory_content SET body = '/1. 연산
/2. 구조
/3. 제약조건' WHERE id = 91;
UPDATE theory_content SET body = '/1. 관계: 2차원 테이블, Codd 제안, 1:1/1:N/N:M 자유
/2. 계층: 트리 형태, 1:N만 허용
/3. 네트워크: 그래프 형태 (=CODASYL DBTG), N:M 관계' WHERE id = 93;
UPDATE theory_content SET body = '"제 #n 정규형 = #nNF"
/1. 1NF: 도메인 원자값
/2. 2NF: 부분 함수 종속 제거
/3. 3NF: 이행 함수 종속 제거 (A→B, B→C, A→C)
/4. BCNF: 결정자 모두 후보키
/5. 4NF: 다치 종속 제거
/6. 5NF: 조인 종속 제거 (후보키 통해서만 성립)' WHERE id = 102;
UPDATE theory_content SET body = '/1. 테이블 병합
/2. 테이블 분할
/3. 중복 테이블 추가 (집진특: 집계/진행/특정 부분)
/4. 중복 컬럼 허용
/5. 중복 관계 허용' WHERE id = 104;
UPDATE theory_content SET body = '/1. 삽입 이상: 불필요 데이터 함께 삽입
/2. 삭제 이상: 필요 데이터까지 삭제
/3. 갱신 이상: 일부만 갱신되어 불일치' WHERE id = 101;
UPDATE theory_content SET body = '/1. Key-Value: 키에 값 (Redis, DynamoDB)
/2. Column Family: Key 안에 (Column,Value) 조합 (HBase, Cassandra)   <small>*Bigtable 기반
/3. Document Store: 문서 타입(XML/JSON) (MongoDB, Couchbase)
/4. Graph: 그래프 표현 (Neo4j, AllegroGraph) *시멘틱웹/온톨로지' WHERE id = 110;
UPDATE theory_content SET body = '/1. Basically Available: 언제든 접근 가능
/2. Soft-State: 외부 정보로 상태 결정
/3. Eventually Consistency: 시간 경과 후 일관성 유지' WHERE id = 109;
UPDATE theory_content SET body = '/1. 비정형 수집: Chukwa, Flume, Scribe
/2. 정형 수집: Sqoop, Hiho, ETL, FTP
/3. 분산 저장/처리: HDFS, MapReduce
/4. 분산 DB: HBase' WHERE id = 113;
UPDATE theory_content SET body = '/1. 분석: 가공(Pig, Hive), 마이닝(Mahout)
/2. 실시간: SQL(Impala), 워크플로우(Oozie)
/3. 분산 코디네이션: Zookeeper
/4. 시각화: R' WHERE id = 114;
UPDATE theory_content SET body = '/1. Volume: PB급 대규모
/2. Variety: 로그/소셜/위치 등 다양
/3. Velocity: 빠른 증가/수집' WHERE id = 112;
UPDATE theory_content SET body = '/1. 합집합(∪): 전체
/2. 교집합(∩): 공통
/3. 차집합(-): R에만 존재
/4. 카티션 프로덕트(x): 모든 튜플 연결' WHERE id = 97;
UPDATE theory_content SET body = '/1. 무결성: 연산 후 제약 조건 만족
/2. 일관성: 응답 처음~끝 일정
/3. 회복: 장애 시 직전 상태 복구
/4. 보안: 불법 노출/변경 보호
/5. 효율성: 응답/저장 최적화
/6. 확장: 운영 무영향으로 데이터 추가' WHERE id = 120;
UPDATE theory_content SET body = '/1. 요구 조건 분석: 용도 파악, 명세 작성
/2. 개념적 설계: 추상 개념 표현, E-R 다이어그램 (DBMS 독립)
/3. 논리적 설계: 논리적 구조로 매핑, 스키마/트랜잭션 인터페이스 설계
/4. 물리적 설계: 물리적 구조로 변환
/5. 구현: DDL로 DB 생성' WHERE id = 121;
UPDATE theory_content SET body = '<label>분석 절차</label>
/1. HW/SW 구성, 네트워크 현황 확인
/2. 테이블/코드 정의서 등 문서 확인
/3. 체크리스트 작성
/4. 인터뷰/설문 조사 실시
/5. 요구사항 정의서 작성' WHERE id = 125;
UPDATE theory_content SET body = '/1. 송신 시스템 : 연계할 데이터를 송신
/2. 수신 시스템 : 수신한 데이터를 변환해 저장하고 활용하는 시스템
/3. 중계 시스템 : 송신-수신 시스템 사이에서 송수신하고 모니터링하는 시스템' WHERE id = 124;
UPDATE theory_content SET body = '/1. DB Link: 수신측 DB 링크 생성, 송신측에서 참조
/2. DB Connection: Connection Pool 이용하여 연결
/3. API: 데이터 교환 규격 인터페이스
/4. JDBC: 자바에서 DB 접속 API
/5. 하이퍼링크: 다른 페이지로 이동 속성' WHERE id = 133;
UPDATE theory_content SET body = '/1. 연계 범위/항목 정의: 연계 정보 상세화
/2. 코드 변환/매핑: 코드 관리 항목 변환
/3. 식별자/변경 구분 추가: 데이터 구분 식별자, 작업 구분 추가
/4. 데이터 표현 방법 정의: 범위/항목/매핑 정의 후 데이터 구성
/5. 정의서/명세서 작성: 정의된 항목 문서화' WHERE id = 127;
UPDATE theory_content SET body = '/1. 인터페이스 데이터 공통부 : 표준 항목
/2. 인터페이스 데이터 개별부 : 개별 데이터
/3. 인터페이스 데이터 종료부 : 전송데이터의 끝을 알림' WHERE id = 128;
UPDATE theory_content SET body = '<label>구성요소</label>
/1. 인터페이스 ID
/2. 최대 처리 횟수
/3. 데이터 크기(평균/최대)
/4. 시스템 정보(송수신): 시스템명, 업무명, 연계방식
/5. 데이터 정보(송수신): 번호, 필드, 데이터 타입' WHERE id = 129;
UPDATE theory_content SET body = '/1. 코드 정의서
/2. 테이블 정의서
/3. 응용 프로그램 구성도 (화면 설계서, 사용자 인터페이스 정의서 등)
/4. 시스템 구성도 (소프트웨어 구성도, 하드웨어 구성도, 네트워크 구성도 등)' WHERE id = 126;
UPDATE theory_content SET body = '/1. 연계 데이터 추출/생성
/2. 코드 매핑(데이터 변환)
/3. 연계 테이블/파일 생성
/4. 로그 기록
/5. 연계 서버/송수신 어댑터
/6. 전송
/7. 수신 데이터 DB 반영' WHERE id = 135;
UPDATE theory_content SET body = '/1. EAI: 서로 다른 플랫폼/애플리케이션 간 연계 솔루션
/2. ESB: 미들웨어(버스) 중심 느슨한 결합 통합 아키텍처
/3. Socket: 프로세스 간 통신 접속점(IP + 포트넘버)' WHERE id = 134;
UPDATE theory_content SET body = '<label>유형</label>
/1. 과정 추상화: 전반적 흐름만 파악하게 설계
/2. 데이터 추상화: 데이터 구조를 대표 표현으로 대체
/3. 제어 추상화: 이벤트 절차를 대표 표현으로 대체' WHERE id = 157;
UPDATE theory_content SET body = '/1. 직접 연계: 중간 매개체 없이 직접 연계
     · 장점: 구현 쉽고 개발 기간 짧음 
   · 단점: 결합도 높음
     · 종류: DB Link, DB Connection, API, JDBC, 하이퍼링크
/2. 간접 연계: 중간 매개체를 두어 연계
     · 장점: 상이한 네트워크/프로토콜 연계 가능   
 · 단점: 성능 저하, 비용 높음
     · 종류: EAI, ESB, Socket' WHERE id = 132;
UPDATE theory_content SET body = '<label>오류 유형</label>
/1. 송수신 시스템 연계 프로그램 오류
/2. 연계 서버 오류
/3. 연계 데이터 오류

<label>처리 절차</label>
1차: 연계 서버 모니터링 화면으로 오류 현황 확인
2차: 오류 로그 테이블/파일 확인
3차: 원인 파악 후 조치' WHERE id = 138;
UPDATE theory_content SET body = '/1. SOAP : HTTP, HTTPS 등을 사용해 XML 기반의 메시지를 교환하는 프로토콜
/2. WSDL : 웹 서비스의 정보가 기술된 XML 형식의 언어
/3. UDDI : WSDL의 등록 및 검색을 위한 저장소' WHERE id = 147;
UPDATE theory_content SET body = '/1. 송신 시스템: 데이터 생성/추출, 코드 매핑/변환, 인터페이스 테이블 등록 시
/2. 수신 시스템: 데이터 로드, 코드 매핑/변환, 운영 DB 반영 시
/3. 연계 서버: 데이터 로드/전송 변환, 송수신, 수신 형식 변환/로드 시' WHERE id = 137;
UPDATE theory_content SET body = '/1. 빌드 도구
/2. 구현 도구
/3. 테스트 도구
/4. 형상관리 도구' WHERE id = 153;
UPDATE theory_content SET body = '<label>서버 종류</label>
/1. 웹 서버: 클라이언트 요청 직접 처리, 정적 파일 제공
/2. WAS: 동적 서비스 제공, 웹 서버-DB 서버 간 인터페이스
/3. DB 서버: 데이터베이스와 DBMS 운영
/4. 파일 서버: 서비스용 파일 저장' WHERE id = 151;
UPDATE theory_content SET body = '/1. 적정성: SW 목적에 적합
/2. 효율성: 코드 작성/구현이 효율적
/3. 이식성: 다양한 시스템/환경 적용 가능
/4. 친밀성: 개발자 이해도/활용도 높음
/5. 범용성: 다른 사례 존재, 여러 분야 활용' WHERE id = 154;
UPDATE theory_content SET body = '<label>시스템 SW</label>
   · OS, 서버 프로그램, DBMS

<label>개발 SW</label>
/1. 요구사항 관리 도구: 요구사항 수집/분석/추적
/2. 설계/모델링 도구: UML 지원, 설계 모델링
/3. 구현 도구: 애플리케이션 실제 구현
/4. 빌드 도구: 빌드/배포/라이브러리 관리
/5. 테스트 도구: 요구사항 적합 여부 테스트
/6. 형상 관리 도구: 산출물 버전별 관리' WHERE id = 152;
UPDATE theory_content SET body = '/1. 관리 대상: 송수신 연계 프로그램의 장애/오류 정의
/2. 오류 코드/메시지: 주제별 분류 후 코드 부여, 메시지 정의
/3. 관리 방식: 많으면 테이블, 적으면 파일 관리
/4. 기록 방식: 인터페이스 로그, 연계 데이터 로그로 설계' WHERE id = 139;
UPDATE theory_content SET body = '송신: DB 추출 → 대상 컬럼 암호화 → 인터페이스 테이블/파일 등록 송신
수신: 암호화 컬럼 복호화 → 운영 DB 반영

<label>적용 절차</label>
/1. 암호화 대상, 알고리즘, 키 선정
/2. 대상 컬럼 데이터 길이 변경
/3. 암호화 라이브러리 확보/설치
/4. 연계 프로그램에서 암복호화 수행' WHERE id = 142;
UPDATE theory_content SET body = '/1. DRM: 디지털 저작물 암호화로 무단 사용 방지
/2. 워터 마킹: 콘텐츠에 저작자 정보 삽입, 원소유자 증명
/3. 핑거프린팅: 저작권+구매자 정보 삽입, 불법 배포자 추적
/4. 허니팟: 허술하게 만든 유인 시스템
/5. OWASP Top 10: 웹 앱 10대 보안 취약점 가이드
/6. CC: 컴퓨터 보안 국제 평가 기준
/7. CVE: SW 공통 취약점 식별 (CVE-연도-순서)
/8. CWE: SW 공통 약점 식별
/9. CVSS: 공통 취약점 등급 시스템
/10. 난독화: 코드 가독성 낮춰 역공학 대비
/11. Tripwire: 백도어·설정 파일 변화 감지
/12. 사이버 킬체인: 공격형 방위 시스템, APT 방어 모델
/13. Tcpdump: 스니핑 도구 (패킷 내용 출력)
/14. Ping: 원격 호스트 정상 운영 확인
/15. CPTED: 범죄 예방 환경 설계' WHERE id = 414;
UPDATE theory_content SET body = '/1. 객체(Object): 데이터+함수 묶은 모듈, 개체+속성+메서드의 인스턴스
/2. 클래스(Class): 공통 속성/연산의 객체 집합, 추상 데이터 타입
/3. 메시지(Message): 객체 간 상호작용 수단, 동작을 일으키는 외부 요구' WHERE id = 164;
UPDATE theory_content SET body = '/1. 객체 모델링: 객체를 찾아 속성/연산 식별, 객체 다이어그램으로 표시
/2. 동적 모델링: 상태 다이어그램으로 시간 흐름에 따른 동적 행위 표현
/3. 기능 모델링: DFD로 프로세스 간 자료 흐름 중심 처리 표현' WHERE id = 168;
UPDATE theory_content SET body = '/1. 캡슐화(Encapsulation): 세부 내용 은닉, 외부 변경 파급 효과 적음
/2. 상속(Inheritance): 상위 클래스 속성/연산을 하위가 물려받음, 새 속성 추가 가능
/3. 다형성(Polymorphism): 하나의 메시지에 객체마다 고유 방법으로 응답
/4. 연관성(Relationship): 두 개 이상 객체의 상호 참조 관계' WHERE id = 165;
UPDATE theory_content SET body = '<label>규모별 분류</label>
/1. 함수/객체: 클래스/메소드 단위 소스 코드 재사용
/2. 컴포넌트: 수정 없이 인터페이스로 통신하여 재사용
/3. 애플리케이션: 공통 기능 앱 공유하여 재사용' WHERE id = 176;
UPDATE theory_content SET body = '/1. Rumbaugh(럼바우): 객체/동적/기능 모델로 분석(OMT)
/2. Booch(부치): 미시적/거시적 개발 프로세스 사용
/3. Jacobson: 유스케이스(Use Case) 강조
/4. Coad와 Yourdon: E-R 다이어그램으로 객체 행위 모델링
/5. Wirfs-Brock: 분석/설계 구분 없이 연속 수행' WHERE id = 167;
UPDATE theory_content SET body = '/1. 내용(Content): 다른 모듈 내부 변수/기능 직접 사용
/2. 공통(Common): 전역 변수 공유
/3. 외부(External): 외부 데이터 포맷/프로토콜 공유
/4. 제어(Control): 다른 모듈 내부 논리 제어
/5. 스탬프(Stamp): 배열/객체 등 전달
/6. 자료(Data): 파라미터로만 상호작용' WHERE id = 171;
UPDATE theory_content SET body = '/1. 계층화 패턴(Layers): 시스템을 계층으로 구분(ex. OSI 7계층), 
   · 마주보는 계층끼리만 상호작용
/2. 클라이언트-서버 패턴: 하나의 서버 + 다수 클라이언트
/3. 파이프-필터 패턴: 데이터 스트림 처리(ex. Unix Shell)
   · 처리 후 다음 서브시스템으로 전달
/4. 브로커 패턴: 브로커가 요청에 적합한 컴포넌트 연결
/5. MVC 패턴: 모델(데이터), 뷰(표시), 컨트롤러(입력 처리)로 구조화' WHERE id = 162;
UPDATE theory_content SET body = '/1. SRP(단일 책임): 객체는 하나의 책임만 가짐
/2. OCP(개방-폐쇄): 변경 없이 기능 추가 가능하도록 설계
/3. LSP(리스코프 치환): 자식은 부모 기능 수행 가능해야 함
/4. ISP(인터페이스 분리): 미사용 인터페이스에 의존하지 않음
/5. DIP(의존 역전): 추상성 높은 클래스와 의존 관계' WHERE id = 169;
UPDATE theory_content SET body = '/1. 정확성(Correctness): 필요성을 정확히 작성
/2. 명확성(Clarity): 중의적 해석 없도록 작성
/3. 완전성(Completeness): 필요한 모든 것 기술
/4. 일관성(Consistency): 상호 충돌 없도록 작성
/5. 추적성(Traceability): 출처/관련 시스템 파악 가능' WHERE id = 175;
UPDATE theory_content SET body = '/1. 퍼싸드(Facade): 복잡한 시스템에 단순 인터페이스 제공
/2. 플라이웨이트(Flyweight): 객체 공유로 메모리 절약
/3. 컴포지트(Composite): 트리 구조로 복합/단일 객체 동일 취급
/4. 프록시(Proxy): 접근 어려운 객체와의 인터페이스 역할
/5. 브리지(Bridge): 구현부에서 추상층 분리, 결합도 낮춤
/6. 어댑터(Adapter): 호환성 없는 인터페이스 변환
/7. 데코레이터(Decorator): 객체 결합으로 기능 확장' WHERE id = 184;
UPDATE theory_content SET body = '<label>블록 암호</label>
/1. DES: NIST 발표. 키 56bit, 블록 64bit
/2. 3DES: DES를 3번 적용하여 보안 강화
/3. AES: 3DES를 대체한 미국 표준 암호
   · 키 길이에 따라 라운드 수 결정 
<small>128bit→10, 192bit→12, 256bit→14
   · 각 라운드 4단계
 <small>SubBytes(치환) → ShiftRows(행 이동) → MixColumns(열 혼합) → AddRoundKey(키 합산)
/4. Skipjack: 미국 국가안보국(NSA)에서 개발한 64비트 블록 암호 알고리즘 (클리퍼 칩에 내장)
/5. SEED: KISA 개발. 16라운드, 128비트 블록
/6. ARIA: 국정원+산학연 개발
/7. IDEA: DES 대체 목적

<label>스트림 암호</label>
/1. LFSR: 선형 되먹임 시프트 레지스터
/2. RC4: 셔플링+XOR 연산' WHERE id = 394;
UPDATE theory_content SET body = '<label>필수 요소</label>
/1. 대용량 데이터: 대량 데이터 처리 가능
/2. 자동화: 사용자 개입 없이 수행
/3. 견고성: 중단 없이 처리
/4. 안정성/신뢰성: 오류 추적 가능
/5. 성능: 지정 시간 내 처리 완료' WHERE id = 189;
UPDATE theory_content SET body = '/1. 이벤트 배치 : 사전에 정의된 조건이 충족될 때 실행
/2. 온디맨드 배치 : 사용자의 요구가 있을 때 실행
/3. 정기 배치 : 정해진 시점에 실행' WHERE id = 190;
UPDATE theory_content SET body = '/1. Spring: Java, 전자정부 표준 프레임워크 기반
/2. Node.js: JavaScript, 비동기 입출력/이벤트 기반 고성능
/3. Django: Python, 컴포넌트 재사용/플러그인화
/4. Codeigniter: PHP, 간편 인터페이스/적은 자원
/5. Ruby on Rails: Ruby, 테스트용 웹 서버 지원' WHERE id = 187;
UPDATE theory_content SET body = '/1. DTO/VO: 데이터 교환용 객체(DTO: 교환 객체, VO: 읽기 전용)
/2. SQL: 삽입/변경/삭제용 SQL문 생성
/3. DAO: DB 접근하여 SQL로 데이터 조작
/4. Service: 사용자 요청 응답 로직 구현
/5. Controller: 요청에 서비스 호출 후 결과 반환' WHERE id = 188;
UPDATE theory_content SET body = '/1. 스프링 배치(Spring Batch): 로그/트랜잭션 관리, 작업 통계/재시작 기능
/2. 쿼츠(Quartz): Job과 Trigger 분리, 오픈 소스 스케줄러
/3. Cron: 리눅스 기본 스케줄러' WHERE id = 191;
UPDATE theory_content SET body = '/1. 식별: 데이터 성격에 따라 구분
/2. 분류: 동일 유형 데이터 그룹화
/3. 배열: 의미 부여하여 나열
/4. 표준화: 기준에 맞추어 표현
/5. 간소화: 복잡한 데이터 간소화' WHERE id = 178;
UPDATE theory_content SET body = '/1. 생성 패턴 (5개) : 클래스나 객체의 생성과 참조 과정을 정의
/2. 구조 패턴 (7개) : 클래스나 객체들을 조합하여 더 큰 구조로 만드는 패턴
/3. 행위 패턴 (11개) : 클래스나 객체들이 상호작용하는 방법이나 책임 분배 방법을 정의' WHERE id = 181;
UPDATE theory_content SET body = '/1. 패턴 이름
/2. 문제 및 배경
/3. 솔루션
/4. 사례
/5. 결과
/6. 샘플코드' WHERE id = 182;
UPDATE theory_content SET body = '/1. 팩토리 메소드(Factory Method): 상위에서 인터페이스 정의, 서브 클래스가 생성
/2. 프로토타입(Prototype): 원형 객체 복사하여 생성
/3. 빌더(Builder): 객체 조립 생성, 생성/구현 방법 분리
/4. 싱글톤(Singleton): 객체 하나뿐 보장, 동시 참조 불가
/5. 추상 팩토리(Abstract Factory): 구체 클래스 의존 없이 객체 그룹 생성' WHERE id = 183;
UPDATE theory_content SET body = '/1. 기밀성: 인가된 사용자에게만 접근 허용, 전송 중 노출돼도 읽기 불가
/2. 무결성: 인가된 사용자만 정당한 방법으로 수정 가능
/3. 가용성: 인가된 사용자는 언제든 자원 사용 가능
/4. 인증: 합법적 사용자인지 확인 (패스워드, 카드, 지문 등)
/5. 부인 방지: 송수신 사실 부인 불가하도록 증거 제공' WHERE id = 589;
UPDATE theory_content SET body = '/1. 사용자 인터페이스
/2. 시스템 인터페이스' WHERE id = 197;
UPDATE theory_content SET body = '<label>종류</label>
/1. 일반적 설계서: 목록, 상세 데이터 명세, 세부 정보 정의
/2. 정적/동적 모형 설계서: 다이어그램으로 구성요소 표현' WHERE id = 199;
UPDATE theory_content SET body = '/1. Point-to-Point: 1:1 단순 통합, 변경/재사용 어려움
/2. Hub & Spoke: 허브 중앙집중, 유지보수 용이, 허브 장애 시 전체 영향
/3. Message Bus: 미들웨어(버스) 연계, 확장성/대용량 우수
/4. Hybrid: Hub&Spoke + Message Bus 혼합, 병목 최소화' WHERE id = 206;
UPDATE theory_content SET body = '/1. 완전성: 모든 요구사항 누락 없이 반영
/2. 일관성: 모순/충돌 없이 일관성 유지
/3. 명확성: 모든 참여자가 명확히 이해 가능
/4. 기능성: ''어떻게''보다 ''무엇을''에 중점
/5. 검증 가능성: 요구사항 검증 가능 여부
/6. 추적 가능성: 명세서-설계서 추적 가능
/7. 변경 용이성: 변경이 쉽도록 작성' WHERE id = 203;
UPDATE theory_content SET body = '/1. EAI 플랫폼
/2. 어댑터: 핵심장치, 앱 연결 데이터 입출력 도구
/3. 브로커: 포맷/코드 변환
/4. 메시지 큐: 비동기 메시지 송수신
/5. 비즈니스 워크플로우: 정의된 흐름대로 업무 처리' WHERE id = 207;
UPDATE theory_content SET body = '/1. SOAP: XML 기반 메시지를 HTTP/HTTPS/SMTP로 교환하는 프로토콜
/2. UDDI: WSDL 등록, 서비스/제공자 검색 및 접근
/3. WSDL: 웹 서비스 상세정보를 XML로 기술' WHERE id = 210;
UPDATE theory_content SET body = '/1. 입출력 의미 파악
/2. 데이터 표준 확인
/3. 데이터 항목 식별
/4. 데이터 표준 최종확인' WHERE id = 212;
UPDATE theory_content SET body = '/1. 인터페이스 ID
/2. 인터페이스명
/3. 오퍼레이션 이름
/4. 오퍼레이션 개요
/5. 사전 조건
/6. 사후 조건
/7. 파라미터
/8. 반환값' WHERE id = 200;
UPDATE theory_content SET body = '/1. 테스트 결과 정리
/2. 테스트 요약문서 작성
/3. 품질 상태 파악
/4. 결과서 작성
/5. 테스트 실행 절차 리뷰 및 평가' WHERE id = 296;
UPDATE theory_content SET body = '/1. 공유 폴더 방식 : 개발이 완료된 파일을 공유 폴더에 복사 (ex. RCS)
/2. 클라이언트/서버 방식 : 중앙에 버전관리 시스템이 동작 (ex. CVS, SVN)
/3. 분산 저장소 방식 : 로컬 저장소/원격 저장소 분산 (ex. Git, Bitkeeper)' WHERE id = 195;
UPDATE theory_content SET body = '<label>명세서 구성요소</label>
/1. 인터페이스 이름
/2. 연계 대상 시스템
/3. 연계 범위 및 내용
/4. 연계 방식
/5. 송신 데이터
/6. 인터페이스 주기
/7. 기타 고려사항' WHERE id = 196;
UPDATE theory_content SET body = '/1. XMLHttpRequest: 비동기 통신 JS 객체
/2. XML: 특수 목적 마크업 언어
/3. DOM: XML을 트리 구조로 접근하는 API
/4. XSLT: XML을 다른 XML로 변환하는 언어
/5. HTML: 웹 문서 마크업 언어
/6. CSS: 마크업 표시 방법 기술 언어' WHERE id = 222;
UPDATE theory_content SET body = '/1. 요청 이벤트 발생
/2. JS 호출
/3. XMLHttpRequest로 서버 요청 (비동기 처리)
/4. 서버가 AJAX 요청 처리
/5. 데이터로 웹 페이지 일부만 갱신' WHERE id = 223;
UPDATE theory_content SET body = '/1. 리소스 (Resource)
/2. 메서드 (Method)
/3. 메시지 (Message)

REST 메서드:
/1. POST [C] - 생성
/2. GET [R] - 조회
/3. PUT [U] - 수정
/4. DELETE [D] - 삭제' WHERE id = 225;
UPDATE theory_content SET body = '<label>구현 방식</label>
/1. 데이터 통신: 인터페이스 객체 생성 후 통신 전송
/2. 인터페이스 엔티티: 송/수신 시스템에 인터페이스 테이블 구현' WHERE id = 218;
UPDATE theory_content SET body = '<label>대표 APM</label>
/1. 스카우터(Scouter): 앱/DB 모니터링 (오픈소스)
/2. 제니퍼(Jennifer): 전 생애주기 모니터링

APM 유형:
- 리소스 방식: Nagios, Zabbix, Cacti
- 엔드투엔드 방식: VisualVM, 제니퍼, 스카우터' WHERE id = 233;
UPDATE theory_content SET body = '/1. xUnit: 다양한 언어 지원 단위 테스트 프레임워크 (JUnit, CppUnit, NUnit)
/2. STAF: 분산 환경에 데몬으로 테스트 수행
/3. FitNesse: 웹 기반 테스트 케이스 프레임워크
/4. NTAF: STAF + FitNesse 통합 (NHN)
/5. Selenium: 다양한 브라우저/언어 지원 웹 테스트 프레임워크
/6. Watir: 루비 기반 웹 테스트 프레임워크' WHERE id = 232;
UPDATE theory_content SET body = '/1. 화면에서 오류를 인지하도록 구현
/2. 오류 로그 생성
/3. 관련 테이블에 오류 사항 기록' WHERE id = 234;
UPDATE theory_content SET body = '/1. Change Cipher Spec: 협상된 Cipher Spec 알림
/2. Alert: 경고 메시지 전달
/3. Heartbeat: 정상 상태 확인
/4. Handshake: 상호 인증, 암호화 키 협상
/5. Record: 협상된 Cipher Spec 적용' WHERE id = 228;
UPDATE theory_content SET body = '/1. API 방식: 앱 서버에 암호 모듈 (앱서버 부하)
/2. 플러그인 방식: DB 서버에 암호 모듈 (DB서버 부하)
/3. TDE 방식: DBMS 커널 자체 암호화 (Transparent Data Encryption)
/4. 하이브리드: API + 플러그인 (부하 분산)' WHERE id = 230;
UPDATE theory_content SET body = '/1. 대상자 선택 (SQL로 데이터 선택)
/2. 데이터 생성 (JSON 등 형식 가공)
/3. 전송 요청
/4. 데이터 전송
/5. 데이터 수신
/6. 데이터 파싱
/7. 데이터 검증 (포맷/제약조건 오류 검사)
/8. 후속 기능 수행
/9. 수신 결과 생성/전송
/10. 처리 결과 반환' WHERE id = 217;
UPDATE theory_content SET body = '/1. CLI: 텍스트(명령어) 기반
/2. GUI: 그래픽 기반 (마우스, 펜)
/3. NUI: 신체 부위 이용 (터치, 음성)
/4. OUI: 유기적 상호작용 (모든 사물이 입출력장치)' WHERE id = 239;
UPDATE theory_content SET body = '/1. 직관성: 쉽게 이해하고 사용
/2. 유효성: 목적을 정확하고 완벽하게 달성
/3. 학습성: 쉽게 배우고 익힘
/4. 유연성: 요구사항 최대 수용, 인터랙션 포용' WHERE id = 240;
UPDATE theory_content SET body = '/1. 사용자 중심: 이해하기 쉽게 설계
/2. 일관성: 조작법 일관적 설계
/3. 단순성: 조작 방법 단순화
/4. 결과 예측 가능: 결과 예측 가능하도록
/5. 명확성: 인지하기 쉽게
/6. 표준화: 디자인 표준으로 쉽게 사용
/7. 오류 발생 해결: 오류 상황 인지 가능
/8. 접근성: 다양한 계층 수용
/9. 가시성: 주요 기능 메인 화면 노출' WHERE id = 245;
UPDATE theory_content SET body = '/1. 구동 환경 정의: OS, 브라우저, 해상도 등 규정
/2. 레이아웃 정의: 화면 구조, 영역별 메뉴 구성
/3. 네비게이션 정의: 메뉴 타입 선택/적용
/4. 기능 정의: 업무 활동/데이터 관계를 논리적 모델로 상세화
/5. 구성 요소 정의: 그리드, 버튼 등 정의' WHERE id = 244;
UPDATE theory_content SET body = '/1. 와이어프레임: 화면 단위 레이아웃 설계
/2. 스토리보드: 와이어프레임 + 콘텐츠 설명/페이지 이동 흐름
/3. 프로토타입: 와이어프레임/스토리보드 + 인터랙션 적용' WHERE id = 246;
UPDATE theory_content SET body = '/1. 데이터 요구: 데이터 객체들의 주요 특성 정리
/2. 기능 요구: 목적 달성 위한 실행 내용을 동사형 설명
/3. 품질: 품질/서비스/감성적 품질 고려
/4. 제약 사항: 데드라인, 비용, 규제 포함' WHERE id = 257;
UPDATE theory_content SET body = '/1. UX 원칙 정의
/2. 정책 및 철학 설정
/3. 스타일 가이드 정의
/4. UI 패턴 모델 정의
/5. 조직 구성' WHERE id = 242;
UPDATE theory_content SET body = '/1. 페르소나 정의
/2. 콘셉트 모델 정의
/3. 요구사항 정의
/4. UI 컨셉션' WHERE id = 258;
UPDATE theory_content SET body = '<label>종류</label>
/1. 페이퍼 프로토타입: 손으로 직접 작성, 제작 기간/비용 적을 때
/2. 디지털 프로토타입: 프로그램 사용, 재사용/산출물 효과 필요 시' WHERE id = 250;
UPDATE theory_content SET body = '/1. 목표 정의: 사용자 인터뷰 후 비즈니스 요구사항 정의
/2. 활동 사항 정의: 요구사항 기반 활동 사항 정의
/3. UI 요구사항 작성: 실사용자 중심으로 작성' WHERE id = 255;
UPDATE theory_content SET body = '/1. 물리적 제어 분야
/2. 콘텐츠 표현/구성 분야
/3. 편리한 사용 기능 분야' WHERE id = 238;
UPDATE theory_content SET body = '/1. 요구사항 요소 확인: 종류/표현 방식 검토
/2. 정황 시나리오 작성: 목표 달성 방법을 순차적 묘사
/3. 요구사항 작성: 정황 시나리오 기반 작성' WHERE id = 256;
UPDATE theory_content SET body = '/1. 로그 기반
    · 지연 갱신: 완료 전 로그에만 기록, 장애 시 로그 폐기
    · 즉각 갱신: 바로 DB 반영, 장애 시 로그로 되돌림
/2. 체크포인트: 체크포인트 이전으로 복원
/3. 그림자 페이징: 복제본 생성하여 복구

<label>즉시갱신 회복 기법(Immediate Update)</label>
   · 데이터베이스 장애 발생 시 트랜잭션 상태를 되돌리거나(Undo) 재실행(Redo)하여 일관성을 유지
/1. REDO (재실행)
   · 트랜잭션이 COMMIT까지 완료되었으나, 디스크에 반영되기 전에 장애가 난 경우
   · 로그에 기록된 내용을 바탕으로 처음부터 다시 실행하여 디스크에 완전히 반영합니다.

/3. UNDO (취소, 원상복구)
   · 트랜잭션이 COMMIT되지 못하고 중간에 장애가 발생해 실패한 경우
   · 지금까지 실행된 변경 사항들을 모두 취소하고 장애 이전 상태로 되돌립니다.

' WHERE id = 370;
UPDATE theory_content SET body = '<label>순서</label>
/1. 요구사항 최종 확인
/2. 표지/개정 이력 작성
/3. UI 구조 설계: 요구사항/프로토타입 기반
/4. 메뉴 구조 설계: 사이트 맵 기반 메뉴 구조
/5. 화면 설계: 프로토타입/프로세스 참고 페이지별 설계' WHERE id = 266;
UPDATE theory_content SET body = '/1. 완전성: 누락 없이 상세 기술
/2. 일관성: 목표/요구사항/스타일 일관성 유지
/3. 이해성: 누구나 쉽게 이해
/4. 가독성: 표준 템플릿으로 읽기 쉽게
/5. 추적 용이성: 변경 사항 추적 가능
/6. 수정 용이성: 수정/개선이 쉬움' WHERE id = 268;
UPDATE theory_content SET body = '/1. ISO/IEC 9126: SW 품질 특성/평가 국제 표준
/2. ISO/IEC 25010: 9126에 호환성/보안성 강화 개정
/3. ISO/IEC 12119: 패키지 SW 품질 요구사항/테스트 표준
/4. ISO/IEC 14598: SW 품질 측정/평가 절차 표준' WHERE id = 261;
UPDATE theory_content SET body = '/1. 구조 기반: 내부 논리 흐름 기반 (화이트박스) - 구문/결정/조건 기반
/2. 명세 기반: 요구사항 명세 기반 (블랙박스) - 동등 분할, 경계값 분석
/3. 경험 기반: 테스터 경험/직관 기반 - 에러 추정, 체크리스트, 탐색적 테스팅' WHERE id = 276;
UPDATE theory_content SET body = '/1. 주관성: 개인 특성에 따라 다름
/2. 정황성: 상황/환경에 영향 받음
/3. 총체성: 총체적 심리적/감성적 결과' WHERE id = 271;
UPDATE theory_content SET body = '/1. 정적 테스트: 실행 없이 명세서/소스 코드 분석 (워크스루, 인스펙션, 코드 검사)
/2. 동적 테스트: 실행하여 오류 탐색 (블랙박스, 화이트박스)' WHERE id = 275;
UPDATE theory_content SET body = '/1. 검증(Verification): 개발자 시각, 명세서대로 완성 여부
/2. 확인(Validation): 사용자 시각, 요구대로 완성 여부' WHERE id = 277;
UPDATE theory_content SET body = '/1. 완벽한 테스팅 불가능: 결함을 줄일 수 있지만 없다고 증명 불가
/2. 살충제 패러독스: 동일 TC 반복 시 결함 미발견
/3. 초기 테스팅: 후반 갈수록 비용 증가 (요르돈/눈덩이 법칙)
/4. 정황 의존: SW 성격/환경에 맞춰 테스트
/5. 오류-부재의 궤변: 결함 모두 제거해도 요구사항 불만족 시 품질 낮음
/6. 결함 집중(파레토): 결함 80%는 모듈 20%에서 발견
/7. 결함 존재: 테스팅은 결함 존재를 밝히는 활동' WHERE id = 274;
UPDATE theory_content SET body = '/1. 표지 작성: 프로젝트명/시스템명 포함
/2. 개정 이력 작성: 수정 부분/내용 정리
/3. 요구사항 정의서 작성: 요구사항 확인/정리
/4. 시스템 구조 작성: 요구사항/프로토타입 기반 구조 설계
/5. 사이트 맵 작성: 콘텐츠를 메뉴별 구분 설계
/6. 프로세스 정의서 작성: 프로세스를 작업 순서대로 정리
/7. 화면 설계: 페이지별 화면 설계' WHERE id = 264;
UPDATE theory_content SET body = '<label>순서</label>
/1. 기능 작성: 화면 표현 기능 작성
/2. 입력 요소 확인: 입력할 요소 확인
/3. 유스케이스 설계: 요구사항 기반 유스케이스 설계
/4. 기능/양식 확인: 텍스트/콤보/라디오/체크 박스 규칙 정의' WHERE id = 265;
UPDATE theory_content SET body = '/1. 사용자 인수: 시스템 사용 적절성 확인
/2. 운영상 인수: 시스템 관리자 수행 (백업/복원/재난복구)
/3. 계약 인수: 계약 인수/검수 조건 준수 확인
/4. 규정 인수: 정부 지침/법규 준수 확인
/5. 알파: 개발자 장소에서 사용자가 테스트 (통제된 환경)
/6. 베타: 최종 사용자가 실제 환경에서 테스트' WHERE id = 289;
UPDATE theory_content SET body = '/1. 테스트 계획: 목표 정의, 대상/범위 결정
/2. 테스트 분석 및 디자인: 목적/원칙 검토, 요구사항 분석
/3. TC 및 시나리오 작성
/4. 테스트 수행: 환경 구축 후 수행
/5. 결과 평가 및 리포팅: 결과 비교 분석, 결과서 작성
/6. 결함 추적 및 관리' WHERE id = 295;
UPDATE theory_content SET body = '/1. 시스템 구조 파악
/2. 스텁(Stub) 개발: 호출되는 모듈의 기능을 단순 수행하는 시험용 모듈
/3. 깊이/넓이 우선으로 스텁을 실제 모듈로 대체
/4. 회귀 테스트 실시' WHERE id = 290;
UPDATE theory_content SET body = '/1. 하위 모듈을 클러스터로 결합
/2. 드라이버(Driver) 개발: 하위 모듈 호출, 파라미터 전달, 결과 도출
/3. 클러스터 단위 테스트
/4. 드라이버를 실제 모듈로 대체' WHERE id = 291;
UPDATE theory_content SET body = '/1. 부하(Load): 부하를 늘려 임계점 탐색
/2. 스트레스(Stress): 임계점 이상 부하로 비정상 상황 측정
/3. 스파크(Spark): 짧은 시간 내 다수 사용자 집중 시 반응
/4. 내구성(Endurance): 장시간 높은 부하 성능 테스트' WHERE id = 279;
UPDATE theory_content SET body = '/1. 상태 전이: 이벤트에 의한 객체 상태 전이 경우의 수 측정
/2. 원인-결과 그래프: 입력값 관계/출력 영향 분석하여 효용성 높은 TC 선택
/3. 동치 분할: 입력을 유효값/무효값 그룹핑, 대표값 TC 도출
/4. 경계값 분석: 경계값에서 오류 확률 높음을 이용
/5. 비교: 여러 버전에 동일 자료 제공 후 결과 비교
/6. 분류 트리: 트리 구조로 분석/표현
/7. 페어와이즈: 데이터값을 최소 한 번씩 조합
/8. 유스케이스: 프로세스 흐름 기반 테스트
/9. 결정 테이블: 조건-행위를 테이블로 조합 테스트' WHERE id = 284;
UPDATE theory_content SET body = '/1. 기초 경로 검사: 논리적 복잡성 측정, 대표적 화이트박스 기법
/2. 제어 구조 검사
   - 조건 검사: 논리적 조건 테스트
   - 루프 검사: 반복 구조 초점
   - 데이터 흐름 검사: 변수 정의/사용 위치 초점' WHERE id = 281;
UPDATE theory_content SET body = '/1. 계획: 일정/인력/프로세스 확보
/2. 기록: 결함 관리 DB에 등록
/3. 검토: 결함 검토 후 개발자에게 전달
/4. 수정: 개발자가 결함 수정
/5. 재확인: 수정 내용 확인 후 재테스트
/6. 추적/모니터링: DB 이용 대시보드 제공
/7. 최종 분석/보고서 작성' WHERE id = 305;
UPDATE theory_content SET body = '/1. JMeter: HTTP/FTP 등 다양한 프로토콜 부하 테스트 (Cross-Platform)
/2. LoadUI: Drag&Drop 편의성 강화 부하 테스트 (Cross-Platform)
/3. OpenSTA: HTTP/HTTPS 부하 테스트 및 모니터링 (Windows)' WHERE id = 303;
UPDATE theory_content SET body = '/1. 시스템: 비정상 종료, DB 에러 등 환경/DB 처리 결함
/2. 기능: 요구사항 불일치 등 기획/설계 단계 결함
/3. GUI: 부정확한 메시지 등 화면 설계 결함
/4. 문서: 매뉴얼 불일치 등 의사소통/기록 결함' WHERE id = 307;
UPDATE theory_content SET body = '/1. Critical: 테스트 불가 수준
/2. Major: 기능이 기대와 다르게 동작
/3. Normal: 사소한 기능 오작동
/4. Minor: UI 오류
/5. Simple: 미관성 해침' WHERE id = 308;
UPDATE theory_content SET body = '/1. 정적 분석: 실행 없이 코딩 표준/스타일/복잡도/결함 발견
/2. 테스트 실행: 스크립트로 테스트 실행 (데이터 주도/키워드 주도 접근)
/3. 성능 테스트: 가상 사용자로 처리량/응답시간/자원사용률 측정
/4. 테스트 통제: 계획/관리/수행/결함 관리 (형상관리, 결함추적 도구)' WHERE id = 301;
UPDATE theory_content SET body = '/1. 결함 분포: 특정 속성별 결함 수 측정
/2. 결함 추세: 시간에 따른 결함 수 추이
/3. 결함 에이징: 특정 상태 지속 시간 측정' WHERE id = 310;
UPDATE theory_content SET body = '/1. Mantis: 결함/이슈 관리, 단위별 결함 추적
/2. Trac: 결함 추적 및 통합 관리
/3. Redmine: 프로젝트 관리 및 결함 추적
/4. Bugzilla: 결함 신고/확인/처리, 심각도/우선순위 지정' WHERE id = 311;
UPDATE theory_content SET body = '/1. 처리량(Throughput): 주어진 시간에 처리 가능한 트랜잭션 수
/2. 응답 시간(Response Time): 입력 → 응답 출력 개시까지 시간
/3. 경과 시간(Turn Around Time): 입력 → 처리 → 결과 출력까지 시간
/4. 자원 사용률(Resource Usage): CPU/메모리/네트워크 사용량' WHERE id = 312;
UPDATE theory_content SET body = '/1. Scouter: 실시간 통합 모니터링, 튜닝 최적화 (Cross-Platform)
/2. Zabbix: 웹기반 서버/서비스/앱 모니터링 (Cross-Platform)' WHERE id = 313;
UPDATE theory_content SET body = '/1. 도구 설치
/2. 환경설정
/3. 시나리오 작성
/4. 실행 및 모니터링' WHERE id = 314;
UPDATE theory_content SET body = '/1. DB Lock: Lock 해제 시까지 타임아웃
/2. 불필요한 DB Fetch: 대량 데이터 요청으로 응답 저하
/3. Connection Leak: JDBC 객체 미종료
/4. 부적절한 Connection Pool Size
/5. 커밋 관련: 미커밋 반환 또는 불필요한 잦은 커밋' WHERE id = 315;
UPDATE theory_content SET body = '/1. Critical: 전체 기능 미동작
/2. High: 다른 기능 미동작
/3. Medium
/4. Low' WHERE id = 309;
UPDATE theory_content SET body = '/1. 테스트 슈트: 실행환경별 TC 집합
/2. 테스트 스크립트: TC 실행순서 문서 (=스텝, =프로시저)
/3. 목 객체(Mock Object): 조건 입력 시 예정된 행위 수행하는 가짜 객체 (스텁, 드라이버, 스파이, 가짜 객체)' WHERE id = 300;
UPDATE theory_content SET body = '/1. GRANT: 사용 권한 부여
/2. REVOKE: 사용 권한 취소
/3. COMMIT: 결과를 물리적 디스크에 저장
/4. ROLLBACK: 원래 상태로 복구' WHERE id = 333;
UPDATE theory_content SET body = '/1. 가독성: 쉽게 읽을 수 있도록 작성
/2. 단순성: 간단하게, 한 번에 한 가지 처리
/3. 의존성 최소화: 다른 모듈 영향 최소화
/4. 중복 제거: 공통 코드 사용
/5. 추상화: 상위 간략, 상세는 하위에서 구현' WHERE id = 319;
UPDATE theory_content SET body = '/1. 기능 기반: 전체 기능 모수로 측정
/2. 라인: 소스 코드 라인 수 모수로 측정
/3. 코드: 구문 자체의 테스트 정도 (커버리지 = 주로 코드 커버리지)' WHERE id = 322;
UPDATE theory_content SET body = '/1. CREATE: SCHEMA, DOMAIN, TABLE, VIEW, INDEX 정의
/2. ALTER: TABLE 정의 변경
/3. DROP: SCHEMA, DOMAIN, TABLE, VIEW, INDEX 삭제
/4. TRUNCATE: 테이블 모든 데이터 삭제' WHERE id = 325;
UPDATE theory_content SET body = '/1. 오염: 기능 미수행 컴포넌트 다수
/2. 문서 부족: 코드/문서 불일치
/3. 의미없는 이름
/4. 높은 결합도
/5. 아키텍처 침식: 변형으로 품질 저하' WHERE id = 320;
UPDATE theory_content SET body = '/1. COMMIT: 수행 내용 DB에 반영
/2. ROLLBACK: 변경 취소, 이전 상태 복원
/3. SAVEPOINT: ROLLBACK할 저장점 지정 (ROLLBACK TO 저장점명;)
/4. CHECKPOINT: 체크포인트 설정' WHERE id = 335;
UPDATE theory_content SET body = '```sql
단일값 리턴, SELECT 절 사용, NULL 미포함
```
/1. COUNT: 튜플 수 (COUNT(DISTINCT 컬럼) = 중복 제거)
/2. SUM: 합계
/3. AVG: 평균
/4. MAX/MIN: 최대/최소값
/5. STDDEV: 표준편차
/6. VARIANCE: 분산' WHERE id = 346;
UPDATE theory_content SET body = '```sql
SELECT A.번호, B.가격
FROM A, B
ON A.id = B.id
```
 
 /5. EQUI JOIN(동등 조인)
   ·  ''='' 비교로 같은 값 행 연결
 /6. NATURAL JOIN(자연 조인)
   · 중복 속성 제거, 한 번만 표기
 /7. NON-EQUI JOIN(세타 조인)
   · >, <, <>, >=, <= 연산자 사용' WHERE id = 351;
UPDATE theory_content SET body = '/1. UNION: 합집합, 중복 제거
/2. UNION ALL: 완전 합집합, 중복 포함
/3. INTERSECT: 교집합
/4. MINUS(EXCEPT): 차집합, 첫 번째에만 있는 결과' WHERE id = 344;
UPDATE theory_content SET body = '/1. SELECT: 튜플 검색
/2. INSERT: 튜플 삽입
/3. UPDATE: 튜플 갱신
/4. DELETE: 튜플 삭제' WHERE id = 337;
UPDATE theory_content SET body = '/1. IF문: IF ~ THEN ELSIF ~ THEN ELSE ~ END IF;
/2. CASE문: CASE ~ WHEN ~ THEN ELSE ~ END CASE;
/3. LOOP문: LOOP ~ EXIT WHEN ~ END LOOP;
/4. WHILE문: WHILE ~ LOOP EXIT WHEN ~ END LOOP;
/5. FOR LOOP문: FOR ~ IN ~ LOOP ~ END LOOP;' WHERE id = 355;
UPDATE theory_content SET body = '/1. SELECT 절: 단일 행 리턴, 집계 함수 사용
/2. FROM 절: 동적 생성 테이블처럼 사용
/3. WHERE 절: IN, EXISTS 등과 함께 사용' WHERE id = 345;
UPDATE theory_content SET body = '<label>구성</label>
/1. DECLARE: 명칭/변수/인수/타입 정의
/2. BEGIN/END: 시작/종료
/3. CONTROL: 조건문/반복문
/4. SQL: DML, DCL
/5. EXCEPTION: 예외처리
/6. TRANSACTION: DB 적용/취소 결정

<label>변수 [IN | OUT | INOUT]:</label>
- IN: OS → 프로시저 값 전달
- OUT: 프로시저 → OS 결과 전달
- INOUT: 양방향

<label>실행</label>
EXECUTE(EXEC) 프로시저명; 또는 CALL 프로시저명;' WHERE id = 356;
UPDATE theory_content SET body = '/1. Nested-Loop Join (중첩 반복 조인)
/2. Sort-Merge Join (정렬 합병 조인)
/3. Hash Join (해시 조인)' WHERE id = 352;
UPDATE theory_content SET body = '```sql
함수(로우) OVER(ORDER BY 로우 DESC) 별칭
```
/1. 순위 함수 (랭덴로)
- RANK: 동일순위 스킵 (2,2,4,5)
- DENSE_RANK: 동일순위 유지 (2,2,3,4)
- ROW_NUMBER: 차례대로 (2,3,4,5)

2..3..' WHERE id = 348;
UPDATE theory_content SET body = '/1. INNER JOIN: 공통 컬럼값이 같을 때
/2. OUTER JOIN
   - LEFT: 왼쪽 전체 + 오른쪽 동일 데이터
   - RIGHT: 오른쪽 전체 + 왼쪽 동일 데이터
   - FULL: 양쪽 모든 데이터
/3. CROSS JOIN: 조건 없이 모든 조합
/4. SELF JOIN: 자기 자신에 별칭 후 조인' WHERE id = 350;
UPDATE theory_content SET body = '/1. 프로시저: 쿼리들을 함수처럼 실행하는 쿼리 집합
/2. 사용자 정의 함수: SQL 처리 후 단일값 반환
/3. 트리거: 이벤트 발생 시 관련 작업 자동 수행' WHERE id = 354;
UPDATE theory_content SET body = '/1. 비트맵: 컬럼 적고 수정 적을수록 유리
/2. 단일: 하나의 컬럼으로 구성
/3. 순서: 정렬된 순서로 생성
/4. 함수기반: 함수 적용해 생성
/5. 해시: 해시 함수로 접근 (튜플 양 무관, 비용 동일)
/6. 결합: 2개 이상 컬럼 구성
/7. 클러스터드: PK 기준 물리적 순서 생성' WHERE id = 361;
UPDATE theory_content SET body = '<label>ACID</label>
/1. 원자성(Atomicity): All or Nothing
/2. 일관성(Consistency): 실행 후 일관된 상태 유지 (병행 제어)
/3. 격리성(Isolation): 중간 결과에 타 트랜잭션 접근 불가 (고립화 수준)
/4. 영속성(Durability): 완료 결과 영속 저장 (회복기법)' WHERE id = 365;
UPDATE theory_content SET body = '/1. RBO: 규칙(우선순위) 기반 실행 계획 선택, 경로 유도 쉬움
/2. CBO: 비용(수행시간) 기반 실행 계획 선택, 이해도 낮아도 성능 보장' WHERE id = 371;
UPDATE theory_content SET body = '/1. 갱신손실(Lost Update): 동시 갱신 시 하나의 결과 소실
/2. Dirty Read: 미커밋 데이터 읽음
/3. 모순성(Inconsistency): 부분 갱신으로 불일치
/4. 연쇄복귀(Cascading Rollback): 한 트랜잭션 실패로 연쇄 롤백' WHERE id = 368;
UPDATE theory_content SET body = '/1. 슈퍼키 (Super Key): 튜플을 고유하게 식별할 수 있는 속성들의 집합
   · 유일성 
/2. 후보키 (Candidate Key)): 튜플을 고유하게 식별할 수 있는 최소한의 속성 집합 (기본키 후보들)
   · 유일성, 최소성 
/3. 기본키 (Primary Key)): 후보키 중 대표로 선택된 키
/4. 대체키 (Alternate Key)): 후보키 중에서 기본 키로 선택되지 않은 나머지 키
/5. 외래키 (Foreign Key)): 참조하는 테이블의 기본 키(Primary Key)
   · 데이터 무결성을 유지하는 데 중요한 역할
' WHERE id = 591;
UPDATE theory_content SET body = '/1. 범위(Range): 루트→리프 수직 탐색 후 수평 탐색
/2. 전체(Full): 리프 블록 처음~끝 수평 탐색
/3. 단일(Unique): 수직 탐색으로만 스캔
/4. 생략(Skip): 선두 컬럼 없어도 인덱스 활용' WHERE id = 362;
UPDATE theory_content SET body = '/1. 활동(Active): 실행 중
/2. 부분완료(Partially Committed): 마지막 명령문 실행
/3. 완료(Committed): 성공 완료
/4. 실패(Failed): 정상 실행 불가
/5. 철회(Aborted): 트랜잭션 취소' WHERE id = 366;
UPDATE theory_content SET body = '<label>유형</label>
/1. 레인지: 숫자/날짜 범위 기준
/2. 해시: 해시 함수값 기준 (균등 분할)
/3. 리스트: 값 목록 기준
/4. 컴포지트: 2개 이상 결합

장점(성가백합): 성능 향상, 가용성 향상, 백업 가능, 경합 감소' WHERE id = 363;
UPDATE theory_content SET body = '/1. Read Uncommitted: 연산 중 데이터 읽기 허용
/2. Read Committed: 완료 전 읽기 제한
/3. Repeatable Read: 읽는 데이터의 갱신/삭제 제한
/4. Serializable Read: 해당 영역 전체 접근 제한' WHERE id = 369;
UPDATE theory_content SET body = '/1. 로킹: 순차적 진행 보장 (단위 작을수록 공유도/오버헤드 증가)
/2. 낙관적 검증: 검증 없이 진행 후 종료 시 검증
/3. 타임스탬프 순서: 시간순 작업 수행
/4. MVCC: 타임스탬프 비교로 적절한 버전 선택' WHERE id = 367;
UPDATE theory_content SET body = '<label>절차</label>
/1. 문제 SQL 식별 (APM 도구)
/2. 옵티마이저 통계 확인
/3. SQL문 재구성
/4. 인덱스 재구성
/5. 실행계획 유지관리

<label>SQL 재구성</label>
WHERE 절 추가, 연산자 사용 제한, IN을 EXISTS로 대체, 힌트로 경로/조인 순서 변경' WHERE id = 374;
UPDATE theory_content SET body = '/1. Form SQL Injection: HTML Form 기반 인증 취약점 이용
/2. Union SQL Injection: UNION 연산자로 쿼리 결과 결합
/3. Stored Procedure SQL Injection: 저장 프로시저 이용
/4. Mass SQL Injection: 한 번에 대량 DB 값 변조
/5. Error-Based SQL Injection: 에러값 기반 점진적 정보 획득
/6. Blind SQL Injection: 쿼리 결과 참/거짓으로 공격' WHERE id = 383;
UPDATE theory_content SET body = '/1. Stored XSS: 악성 스크립트 포함 웹페이지 읽을 때 감염
/2. Reflected XSS: 악성 URL 클릭 시 스크립트 반사
/3. DOM XSS: DOM 기반 취약점 있는 브라우저 대상' WHERE id = 384;
UPDATE theory_content SET body = '/1. TOCTOU 경쟁 조건: 검사시점과 사용시점 불일치. 동기화 구문으로 한 프로세스만 접근하도록 구성
/2. 종료되지 않는 반복문/재귀 함수: 수행 횟수 제한 또는 종료 조건 점검' WHERE id = 387;
UPDATE theory_content SET body = '/1. 오류 메시지 통한 정보 노출 → 최소 정보만 출력
/2. 오류 상황 대응 부재 → 에러 처리 구문 작성
/3. 부적절한 예외 처리 → 세분화된 예외 처리 수행' WHERE id = 388;
UPDATE theory_content SET body = '/1. 널 포인터 역참조 → 사용 전 널 검사
/2. 부적절한 자원 해제 → 반환 코드 누락 확인
/3. 해제된 자원 사용 → 포인터 초기화
/4. 초기화되지 않은 변수 사용 → 선언 시 메모리 초기화' WHERE id = 389;
UPDATE theory_content SET body = '/1. 적절한 인증 없이 중요 기능 허용 → 재인증 기능 수행
/2. 부적절한 인가 → 모든 실행 경로에 접근 제어 검사
/3. 잘못된 권한 설정 → 관리자만 읽기/쓰기 가능하도록 설정
/4. 취약한 암호화 알고리즘 → 안전한 알고리즘 사용
/5. 중요 정보 평문 저장/전송 → 암호화, HTTPS/SSL 사용
/6. 하드코드된 암호화 키 → 키 생성 모듈 또는 외부 보안 공간 이용' WHERE id = 386;
UPDATE theory_content SET body = '/1. 기밀성: 인가된 사용자에게만 접근 허용, 전송 중 노출돼도 읽기 불가
/2. 무결성: 인가된 사용자만 정당한 방법으로 수정 가능
/3. 가용성: 인가된 사용자는 언제든 자원 사용 가능
/4. 인증: 합법적 사용자인지 확인 (패스워드, 카드, 지문 등)
/5. 부인 방지: 송수신 사실 부인 불가하도록 증거 제공' WHERE id = 377;
UPDATE theory_content SET body = '/1. 입력데이터 검증 및 표현
/2. 보안 기능
/3. 시간 및 상태
/4. 에러 처리
/5. 코드 오류
/6. 캡슐화
/7. API 오용' WHERE id = 379;
UPDATE theory_content SET body = '/1. 자산: 보호 대상
/2. 위협: 자산에 악영향 끼칠 수 있는 사건/행위
/3. 취약점: 위협 발생 사전 조건
/4. 위험: 위협이 취약점 이용하여 손실 끼칠 가능성' WHERE id = 380;
UPDATE theory_content SET body = '/1. 잘못된 세션에 의한 정보 노출: 지역 변수 활용
/2. 남은 디버그 코드: 배포 전 코드 검사
/3. 시스템 데이터 정보 노출: 최소 정보만 제공
/4. Public 메소드로 반환된 Private 배열: 복제본으로 반환
/5. Private 배열에 Public 데이터 할당: 값을 직접 저장' WHERE id = 391;
UPDATE theory_content SET body = '/1. DNS Lookup 의존 보안 결정 → IP 주소 직접 입력
/2. 취약한 API 사용 → 안전한 함수로 대체' WHERE id = 392;
UPDATE theory_content SET body = '/1. 스택가드: 카나리 삽입, 변경 시 오버플로우 간주
/2. 스택쉴드: 복귀주소를 특수 스택에 저장, 종료 시 비교
/3. ASLR: 주소 공간 배치 난수화
/4. 안전한 함수: scanf() 대신 fscanf() 등
/5. 실행 제한: 스택 쓰기 권한 제한' WHERE id = 403;
UPDATE theory_content SET body = '/1. 도메인(domain): 속성이 가질 수 있는 원자값의 집합
/2. 스키마(schema): DB의 구조/제약조건 정보 구조
/3. 테이블: 데이터 저장 공간 (=릴레이션, =엔터티)
/4. 뷰: 기본 테이블에서 유도되는 가상 테이블
/5. 인덱스: 검색 시간 단축용 보조 데이터 구조

/6. 튜플(Tuple) = Row = 레코드, 테이블에서 한 행(Row)을 의미하며, 하나의 레코드를 구성하는 요소, 중복 불가
/7. 애트리뷰트(Attribute) = Column : 데이터의 속성, 특성
/8. 카디널리티(Cardinality): 테이블에 저장된 행(Row)의 총 개수
/9. 디그리(Degree): 애트리뷰트 수

/11. 인스턴스(instance): 실제 데이터가 저장되어 있는 테이블의 내용 전체를 의미하며, 데이터의 상태를 나타냄
' WHERE id = 590;
UPDATE theory_content SET body = '/1. HTTP GET 플러딩: 과도한 GET으로 웹서버 직접 처리 유도
/2. Slowloris: 헤더 조작하여 서버가 온전한 헤더 대기하게 함
/3. RUDY: Content-Length 크게, 데이터 소량 전송하여 연결 유지
/4. Slow HTTP Read DoS: TCP 윈도·처리율 감소 후 다량 HTTP 요청
/5. Hulk DoS: URL 계속 변경하며 다량 GET 요청
/6. Hash DoS: 해시 테이블에 해시 충돌 유발
/7. DRDoS: 반사 서버로부터 다량 응답 받도록 유도' WHERE id = 399;
UPDATE theory_content SET body = '/1. 디피-헬만: 최초 비밀키 교환 프로토콜. 이산대수 기반
/2. RSA: 소인수 분해 기반. 수학교수 3명 앞글자
/3. ECC: 타원 곡선 암호. RSA 대안
/4. ElGamal: 이산대수 기반. 전자서명 사용 가능' WHERE id = 395;
UPDATE theory_content SET body = '/1. SHA 시리즈: NSA 설계, NIST 발표. SHA-1(DSA에서 사용), SHA-256/384/512
/2. MD5: MD4 대체. 블록 512bit, 키 128bit
/3. HAS-160: 국내 표준. KCDSA용 (MD5+SHA-1 장점)
/4. N-NASH: NTT 발표. 블록/키 128bit
/5. SNEFRU: 32비트 프로세서 구현 용이 목적

무결성 보장:
   ·  MDC: 키 미사용 변경 감지 코드
   ·  MAC: 키 사용 메시지 인증 코드
     · RBAC: 중앙 관리자가 사용자와 시스템의 상호관계를 통제하며 조직 내 맡은 역할(Role)에 기초하여 자원에 대한 접근을 제한하는 방법  ' WHERE id = 396;
UPDATE theory_content SET body = '/1. 스미싱: SMS+피싱. 문자로 개인정보 탈취/소액결제 유도
/2. 스피어 피싱: 특정 대상에게 위장 메일로 개인정보 탈취
/3. APT: 특정 대상 목표 지능적/지속적 공격
/4. 무차별 대입 공격: 모든 값 대입하여 공격
/5. 큐싱: QR코드+피싱
/6. SQL 삽입: 취약 사이트에 SQL 삽입하여 데이터 조작
/7. XSS: 스크립트 취약점 악용 해킹
/8. 스니핑: 네트워크 중간에서 패킷 도청 (수동적 공격)' WHERE id = 400;
UPDATE theory_content SET body = '/1. L2TP: VPN에서 터널을 생성할 때 사용하는 대표적인 2계층(데이터 링크) 터널링 프로토콜
/2. IPSec: 3계층 보안 프로토콜
     · AH: MAC 통해 인증
       ·  ESP: MAC+암호화로 인증+기밀성
       ·  IKE: 키 교환 알고리즘
/3. SSL/TLS: 4~7계층 사이 보안
       ·  Change Cipher Spec: 협상된 Cipher Spec 알림
       ·  Alert: 경고 메시지
       ·  Heartbeat: 정상 상태 확인
       ·   Handshake: 상호 인증+키 협상
       ·  ecord: Cipher Spec 적용
/4. S-HTTP: 클라/서버 간 메시지 암호화 (HTTP 한정)
/5. TKIP: 무선 LAN 보안 표준(WPA)과 여기에 사용되는 동적 키 암호화 프로토콜(TKIP)' WHERE id = 410;
UPDATE theory_content SET body = '/1. 응용 프로그램 로그: 응용 프로그램 이벤트
/2. 보안 로그: 로그온, 리소스 사용 이벤트
/3. 시스템 로그: Windows 시스템 구성요소 이벤트
/4. Setup 로그: 프로그램 설치 이벤트
/5. Forwarded Events: 다른 컴퓨터와 상호작용 이벤트' WHERE id = 412;
UPDATE theory_content SET body = '/1. 개인정보보호법
       ·  고유 식별 번호 (주여운외): 주민등록번호, 여권번호, 운전면허번호, 외국인등록번호
       ·  주의사항 (분도유변훼): 분실, 도난, 유출, 변조, 훼손에 주의
/2. 정보통신망법
/3. 신용정보법' WHERE id = 415;
UPDATE theory_content SET body = '   · 템퍼 프루핑 (Tamper Proofing): 소프트웨어의 불법적인 위·변조 및 역공학을 방지하는 기술

/1. BCP: 비즈니스 연속성 계획
/2. BIA: 비즈니스 영향 평가 (BIA 선행 필요)
/3. DRP: 재해 복구 계획
/4. DRS: 재해 복구 시스템
/5. RTO: 업무중단~복구까지 시간
/6. RPO: 업무중단~정상가동 허용 손실

<label>DRS 유형</label>
- Mirror Site: 주센터+복구센터 모두 운영 (RTO=0)
- Hot Site: 동일 자원 대기 상태 (RTO≤4시간)
- Warm Site: 중요 자원만 동일 수준 (RTO=수일~수주)
- Cold Site: 데이터만 원격 보관 (RTO=수주~수개월)' WHERE id = 413;
UPDATE theory_content SET body = '/1. DAC(임의적 접근 통제): 신분 기반, 데이터 소유자가 권한 부여, ACL 사용
/2. MAC(강제적 접근 통제): 등급 기반, 시스템이 권한 부여
/3. RBAC(역할 기반 접근 통제): 역할 기반, 중앙관리자가 권한 부여

<big>AAA 정보보안기술</big>
/1. 인증(Authentication)
/2. 권한 부여(Authorization)
/3. 계정 관리(Accounting) 프레임워크' WHERE id = 408;
UPDATE theory_content SET body = '/1. C: printf("서식문자열", 변수)
/2. C++: cout << 변수 << endl;
/3. Java: System.out.print() / println() (println은 줄바꿈 포함)
/4. Python: print() (기본 줄바꿈, end=""로 제거)' WHERE id = 417;
UPDATE theory_content SET body = '/1. C: scanf("서식문자열", &변수) — 주소 연산자(&) 필요
/2. C++: cin >> 변수;
/3. Java: Scanner sc = new Scanner(System.in); sc.nextInt() 등
/4. Python: input() — 문자열 반환, 정수는 int(input())' WHERE id = 418;
UPDATE theory_content SET body = '/1. public(+): 모든 클래스에서 접근 가능
/2. protected(#): 같은 패키지 + 상속 하위 클래스
/3. default(~): 같은 패키지 내에서만 (Java 전용)
/4. private(-): 같은 클래스 내에서만' WHERE id = 443;
UPDATE theory_content SET body = '/1. 도움말: 사용 방법 문서
/2. 설치 파일: 설치용 파일
/3. 샘플 코드: 활용 예제' WHERE id = 465;
UPDATE theory_content SET body = '/1. ArrayList: 순서 있는 리스트. add/remove/get
/2. LinkedList: 노드 기반, 삽입/삭제 빈번 시 유리
/3. HashMap: 키-값 쌍. put/remove/get
/4. HashSet: 중복 무시, 순서 없음. add/remove' WHERE id = 468;
UPDATE theory_content SET body = '/1. 객체: 개체+속성+메서드로 이루어진 인스턴스. 클래스로부터 생성된 실체
/2. 클래스: 객체의 설계도. 속성(변수)+행위(메서드) 정의
/3. 메서드: 객체 간 통신 수단, 메시지를 통해 호출' WHERE id = 470;
UPDATE theory_content SET body = '/1. 명령형(절차형): 순차적 명령 수행
/2. 객체지향: 객체 간 상호작용, 캡슐화·상속·다형성
/3. 함수형: 수학적 함수 조합, 순수 함수(부작용 없음)
/4. 논리형: 논리적 추론 기반, 규칙·사실 정의 후 질의' WHERE id = 458;
UPDATE theory_content SET body = '/1. 요구 반입: 참조 요구 시 적재
/2. 예상 반입: 참조될 것을 미리 예상하여 적재' WHERE id = 488;
UPDATE theory_content SET body = '<label>UNIX의 특징</label>
/1. 대화식 운영체제
/2. 다중 작업(Multi-Tasking)
/3. 다중 사용자(Multi-User)
/4. 이식성: C 언어로 작성
/5. 계층 트리 구조 파일 시스템' WHERE id = 481;
UPDATE theory_content SET body = '/1. 연속 할당: 연속된 공간에 할당
/2. 단일 분할: OS 영역+사용자 영역으로 분할
/3. 다중 분할: 사용자 영역을 여러 개로 분할
/4. 분산 할당: 여러 조각으로 비연속 할당
/5. 페이징: 동일 크기 페이지로 분할 관리
/6. 세그먼테이션: 가변 크기 세그먼트로 분할 관리' WHERE id = 490;
UPDATE theory_content SET body = '/1. 편리성: 편리한 인터페이스 제공
/2. 인터페이스: HW-사용자 간 인터페이스 담당
/3. 스케줄링: 자원 효율적 사용 위한 스케줄링
/4. 자원 관리: CPU, 메모리, 입출력장치 관리
/5. 제어 기능: 입출력장치·사용자 프로그램 제어' WHERE id = 476;
UPDATE theory_content SET body = '/1. FIFO: 가장 먼저 적재된 페이지 교체
/2. LRU: 가장 오래 사용 안 된 페이지 교체
/3. LFU: 사용 빈도 가장 적은 페이지 교체
/4. OPT: 앞으로 가장 오래 사용 안 될 페이지 교체 (이론적 최적)
/5. NUR: 최근 미사용 페이지 교체 (참조·변형 비트)
/6. SCR: FIFO 기반 참조 비트로 한 번 더 기회 부여' WHERE id = 491;
UPDATE theory_content SET body = '/1. GUI: 그래픽 사용자 인터페이스
/2. 선점형 멀티태스킹: OS가 CPU 이용 시간 제어
/3. PnP(Plug and Play): HW 연결 시 자동 드라이버 설치
/4. OLE: 다른 앱의 개체를 삽입·편집 가능' WHERE id = 479;
UPDATE theory_content SET body = '/1. 최초 적합(First Fit): 첫 번째 가용 공간에 배치
/2. 최적 적합(Best Fit): 가장 크기 비슷한 곳에 배치
/3. 최악 적합(Worst Fit): 가장 큰 곳에 배치' WHERE id = 489;
UPDATE theory_content SET body = '/1. 내부 단편화: 할당 공간 > 요청 크기 → 남는 공간
   · 해결: 슬랩 할당
/2. 외부 단편화: 총 빈 공간 충분하나 연속 공간 부족
   · 해결: 버디 시스템, 통합, 압축' WHERE id = 492;
UPDATE theory_content SET body = '/1. 반입(Fetch): 보조→주기억장치 적재 시기 결정
/2. 배치(Placement): 주기억장치 어디에 적재할지 결정
/3. 할당(Allocation): 공간을 어떻게 나눠 할당할지 결정
/4. 교체(Replacement): 빈 공간 없을 때 제거 대상 결정' WHERE id = 487;
UPDATE theory_content SET body = '/1. 디스패치: 준비→실행 (CPU 할당)
/2. 타이머 런 아웃: 실행→준비 (시간 만료)
/3. 블록: 실행→대기 (입출력 발생)
/4. 웨이크업: 대기→준비 (이벤트 완료)' WHERE id = 495;
UPDATE theory_content SET body = '/1. 반환 시간 = 종료 시간 - 도착 시간
/2. 대기 시간 = 반환 시간 - 서비스 시간
/3. 도착 시간: 준비 큐 도착 시점
/4. 서비스 시간(Burst Time): CPU 실행 필요 시간
/5. 종료 시간: 완료 시점' WHERE id = 498;
UPDATE theory_content SET body = '/1. RR(라운드 로빈): 시간 할당량만큼 실행 후 대기 큐 뒤로. 할당량 클수록 FIFO에 근접
/2. SRT: 남은 시간 가장 짧은 프로세스 선점 (SJF 선점형)
/3. 다단계 큐: 여러 큐에 독립 스케줄링
/4. 다단계 피드백 큐: 큐마다 다른 시간 할당량. FIFO+RR 결합. 큐 간 이동 가능' WHERE id = 501;
UPDATE theory_content SET body = '   · 서킷 스위칭: 전용 회선 독점 사용 (전화 통신)
   · 패킷 스위칭: 패킷 단위 분할 전송
    · <small>X.25: 오류/흐름 제어
   · <small>프레임 릴레이: 고속 전송
    ·  <small>ATM: 53바이트 셀 단위 비동기 전송

/1. 가상 회선 (Virtual Circuit): 연결형 서비스로, 패킷을 전송하기 전에 미리 논리적인 연결 경로를 설정하여 모든 패킷이 동일한 경로로 전송됨
   · 안정적, 순서 보장
/2. 데이터그램 (Datagram): 비연결형 서비스로, 패킷마다 독립적으로 경로를 선택하여 전송됨 
   · 유연함, 순서 바뀔 수 있음

<label><big>애드혹 네트워크 (Ad-hoc)</big></label>
고정된 유선 인프라 없이 단말기끼리 자율적으로 구성하는 무선 네트워크
· 별도의 기지국(AP)이나 중앙 제어 장치 없이 동적으로 망을 형성
· 재난 지역, 군사 목적 등 긴급하게 임시 네트워크를 구축해야 할 때 주로 활용' WHERE id = 504;
UPDATE theory_content SET body = '/1. 듀얼 스택: IPv4/IPv6 모두 탑재, 상대에 따라 선택
/2. 터널링: IPv4 망에 터널 만들어 IPv6 패킷 캡슐화 전송
/3. 주소 변환: IPv4↔IPv6 상호 변환 (NAT-PT 등)' WHERE id = 533;
UPDATE theory_content SET body = '   /1. IaaS(인프라형): 서버/스토리지/네트워크 제공 
   · <small>AWS EC2, Azure VM
     · 하둡 (Hadoop): 대용량 데이터 분산 처리를 위한 오픈소스 프레임워크 (HDFS, MapReduce) 
   /2. PaaS(플랫폼형): 개발 환경/미들웨어 제공 
   · <small> Google App Engine, Heroku
   /3. SaaS(소프트웨어형): 완성 SW 서비스 제공 
   · <small> Google Docs, Office 365' WHERE id = 536;
UPDATE theory_content SET body = '<label>IPv6의 특징</label>
/1. IP주소 확장: 128비트, 거의 무한 주소
/2. 인증·보안: IPSec 내장
/3. 실시간 패킷 추적: Flow Label
/4. Plug & Play: 자동 주소 설정
/5. 이식성: 다양한 환경
/6. 단순 헤더: IPv4보다 단순화' WHERE id = 530;
UPDATE theory_content SET body = '/1. 미디어 형태 선정
/2. 관리 체계 확인
/3. 설치 파일 및 매뉴얼 확인
/4. 배포본 검증
/5. 배포용 미디어 정보 확인
/6. 최종 인증 확인 및 배포' WHERE id = 548;
UPDATE theory_content SET body = '/1. 전체 백업(Full): 데이터 전체 백업
/2. 차등 백업(Differential): 마지막 전체 백업 이후 변경된 모든 데이터 백업
/3. 증분 백업(Incremental): 정해진 시점 이후 변경 데이터만 백업' WHERE id = 549;
UPDATE theory_content SET body = '/1. 헤더: 이름, 제품명, 버전, 날짜
/2. 개요: 제품/변경에 대한 간략한 설명
/3. 목적: 새 기능 목록과 노트 목적
/4. 이슈 요약: 버그/추가 항목 요약
/5. 재현 항목: 버그 재현 절차
/6. 수정/개선 내용: 수정/개선 설명
/7. 사용자 영향도: 사용자 영향 설명
/8. SW 지원 영향도: SW 지원 영향 설명
/9. 노트: 설치/업그레이드 항목
/10. 면책조항: 회사/SW 관련 면책
/11. 연락정보: 지원/문의 연락처' WHERE id = 551;
UPDATE theory_content SET body = '/1. 모듈 식별
/2. 릴리즈 정보 확인
/3. 릴리즈 노트 개요 작성
/4. 영향도 체크
/5. 정식 릴리즈 노트 작성
/6. 추가 개선 항목 식별' WHERE id = 552;
UPDATE theory_content SET body = '/1. 콘텐츠 제공자: 콘텐츠를 제공하는 저작권자
/2. DRM 콘텐츠: 암호화된 서비스 콘텐츠
/3. 패키저: 메타데이터와 함께 암호화하여 배포 형태로 묶는 프로그램
/4. 클리어링 하우스: 사용 권한/라이선스 발급/결제 관리
/5. 콘텐츠 소비자: 콘텐츠 구매/사용 주체
/6. DRM 컨트롤러: 이용 권한을 통제하는 프로그램
/7. 보안 컨테이너: 콘텐츠 원본의 안전한 유통을 위한 전자적 보안 장치' WHERE id = 555;
UPDATE theory_content SET body = '/1. 온프레미스: 자체 서버 직접 설치·운영. 
   · 초기 비용 크지만 보안·커스터마이징 유리
/2. 클라우드: 클라우드 서비스 이용.
   · 초기 비용 적고 확장성 우수
/3. 하이브리드: 온프레미스+클라우드 결합' WHERE id = 540;
UPDATE theory_content SET body = '/1. 기능 식별
/2. 모듈화
/3. 빌드 진행
/4. 사용자 환경 분석
/5. 패키징 및 적용 시험
/6. 패키징 변경 개선
/7. 배포' WHERE id = 545;
UPDATE theory_content SET body = '/1. 목차 및 개요: 전체 내용 목차와 개요
/2. 이력 정보: 변경 이력
/3. 매뉴얼 주석: 주의/참고 사항
/4. 설치 도구 구성: 설치 필요 도구 구성' WHERE id = 560;
UPDATE theory_content SET body = '/1. 기능 식별
/2. 사용자 화면 분류
/3. 사용자 환경 파일 확인
/4. 초기화 절차 확인
/5. 이상 Case 확인
/6. 최종 매뉴얼 적용' WHERE id = 564;
UPDATE theory_content SET body = '/1. 작성 지침 정의
/2. 구성요소 정의
/3. 구성요소별 내용 작성
/4. 검토: 적합성 검토' WHERE id = 563;
UPDATE theory_content SET body = '/1. 저장소(Repository): 최신 파일과 변경 내역 저장소
/2. 가져오기(Import): 빈 저장소에 처음 파일 복사
/3. 체크아웃(Check-Out): 수정 위해 저장소에서 파일 받아옴
/4. 체크인(Check-In): 수정 완료 후 저장소 파일을 새 버전으로 갱신
/5. 커밋(Commit): 이전 갱신 내용과 충돌 시 알림 후 diff로 수정/갱신 완료
/6. 동기화(Update): 저장소 최신 버전으로 동기화' WHERE id = 570;
UPDATE theory_content SET body = '/1. 형상 식별: 관리 대상 정의/식별
/2. 형상 통제: 변경사항 관리, CCB가 변경 승인
/3. 형상 감사: 변경이 적절히 시행되었는지 확인
/4. 형상 기록(상태 보고): 결과 기록/보고' WHERE id = 568;
UPDATE theory_content SET body = '<label>주요 명령어</label>
/1. add: 버전 관리 대상 추가
/2. commit: 변경 내용 저장소 반영
/3. update: 최신 내용 작업 공간 반영
/4. checkout: 저장소에서 소스 가져옴
/5. lock/unlock: 파일 잠금/해제
/6. import: 최초 등록
/7. export: 순수 파일만 가져옴
/8. info: 상세 정보
/9. diff: 차이점 비교
/10. merge: 병합' WHERE id = 573;
UPDATE theory_content SET body = '/1. Import: 저장소에 신규 파일 등록
/2. Check-Out: 수정 위해 파일 가져옴
/3. Commit: 수정 파일을 저장소에 갱신
/4. Update: 최신 버전으로 동기화
/5. Diff: 저장소와 작업 공간 파일 차이 비교' WHERE id = 571;
UPDATE theory_content SET body = '<label>주요 명령어</label>
/1. add: 스테이징 영역 추가
/2. commit: 로컬 저장소 반영
/3. branch: 브랜치 생성
/4. checkout: 브랜치 전환
/5. merge: 브랜치 병합
/6. init: 로컬 저장소 생성
/7. clone: 원격 저장소 복제
/8. push: 원격 저장소에 반영
/9. fetch: 원격→로컬 가져옴(병합 안 함)' WHERE id = 574;
UPDATE theory_content SET body = '/1. 저장소 생성: git init / svn import
/2. 저장소 복제: git clone / svn checkout
/3. 변경사항 반영: commit (공통)
/4. 차이 확인: diff (공통)
/5. 파일 추가: add (공통)
/6. 파일 이동: mv (공통)
/7. 파일 삭제: rm (공통)
/8. 브랜치 생성: git branch / svn copy
/9. 브랜치 병합: merge (공통)
/10. 원격 반영: git push / svn commit
/11. 설정 확인: git config / svn info' WHERE id = 575;
UPDATE theory_content SET body = '/1. 공유 폴더 방식: 로컬 공유 폴더에 저장 관리
   종류: SCCS, RCS, PVCS
   RCS: 수정을 한 사람만으로 제한(잠금 방식)
/2. 클라이언트/서버 방식: 중앙 서버에 저장, 체크인/체크아웃 관리
   종류: CVS, SVN, Clear Case
   CVS: 동시 접근 가능 / Clear Case: 복수 서버/클라이언트 구조
/3. 분산 저장소 방식: 원격+로컬 저장소에 함께 저장 관리
   종류: Git, Bazaar, Mercurial, Bitkeeper' WHERE id = 572;
UPDATE theory_content SET body = '/1. Ant: Java 기반, XML 빌드 스크립트(build.xml), 유연한 빌드
/2. Maven: Java 기반, pom.xml로 라이브러리 자동 다운로드, 의존성 관리
/3. Gradle: Groovy 기반, Ant+Maven 장점 결합, 안드로이드 공식 빌드 도구(build.gradle)
/4. Jenkins: Java 기반 오픈소스 CI/CD 도구, 서버 기반, SVN/Git 연동, 빌드/테스트/배포 자동화' WHERE id = 577;
UPDATE theory_content SET body = '/1. 기능 식별
/2. UI 분류
/3. 설치/백업 파일 확인
/4. Uninstall 절차 확인
/5. 이상 Case 확인
/6. 최종 매뉴얼 적용' WHERE id = 561;
UPDATE theory_content SET body = '/1. 요구사항 분석: 제약조건/목표 정의
/2. 설계: 시스템 구조/UI 등 논리적 설계
/3. 구현: 코드 작성
/4. 테스트: 단위/통합/시스템/인수
/5. 유지보수' WHERE id = 2;
UPDATE theory_content SET body = '/1. 짝 프로그래밍: 페어 개발, 공동 책임
/2. 공동 코드 소유: 누구나 코드 수정 가능
/3. CI(지속적 통합): 여러 번 통합/빌드
/4. 계획 세우기: 가치 정의, 지연 가능성 파악
/5. 작은 릴리즈: 작은 시스템 먼저, 짧은 단위 업데이트
/6. 메타포어: 공통 이름 체계
/7. 간단한 디자인: 단순한 시스템 설계
/8. TDD: 테스트 먼저 후 코드 작성
/9. 리팩토링: 기능 유지하며 중복제거/단순화
/10. 40시간 작업: 주 40시간만
/11. 고객 상주: 고객 풀타임 상주
/12. 코드 표준: 코딩 표준 준수' WHERE id = 16;
UPDATE theory_content SET body = '/1. 분류(Classification): 과거 데이터로 모델 만들어 예측
/2. 연관(Association): 항목 간 종속 관계 (넥타이→셔츠)
/3. 연속(Sequence): 연관+시간 정보
/4. 군집화(Clustering): 유사 특성 그룹 분류 (정보 없이)' WHERE id = 116;
UPDATE theory_content SET body = '/1. 개념적: 추상적/개념적 표현, DB 무관, 산출물: E-R 다이어그램
/2. 논리적: DBMS 설정/스키마 설계/정규화, 관계/계층/네트워크 모델
/3. 물리적: 객체 생성(테이블/뷰/인덱스), 반 정규화' WHERE id = 92;
UPDATE theory_content SET body = '/1. 데이터 생성/추출: 응용 시스템에서 연계 데이터 추출
/2. 코드 매핑/변환: 송신 코드를 수신 코드로 변환
/3. 인터페이스 테이블/파일 생성
/4. 로그 기록: 모든 과정의 결과/오류 기록
/5. 연계 서버/어댑터: 전송 형식 변환 및 송수신 수행
/6. 전송: 네트워크 환경에 맞게 변환 후 전송
/7. 운영 DB 반영: 수신 데이터를 DB에 반영' WHERE id = 136;
UPDATE theory_content SET body = '<label>조건</label>
/1. 선행 조건(Precondition): 호출 전 참이어야 할 조건
/2. 결과 조건(Postcondition): 수행 후 만족해야 할 조건
/3. 불변 조건(Invariant): 실행 중 항상 만족해야 할 조건' WHERE id = 160;
UPDATE theory_content SET body = '/1. 팩토리 메소드: 상위에서 인터페이스 정의, 서브가 생성
/2. 프로토타입: 원형 객체 복사 생성
/3. 빌더: 조립 생성, 동일 생성도 다른 결과 가능
/4. 싱글톤: 객체 하나만 보장, 동시 참조 불가
/5. 추상 팩토리: 연관 객체 그룹 생성, 결합 느슨' WHERE id = 60;
UPDATE theory_content SET body = '/1. 개체 무결성: 기본키를 구성하는 어떤 속성도 NULL 값이나 중복값을 가질 수 없다
   · PRIMARY KEY 제약 조건 
/2. 참조 무결성: 관계 데이터베이스 관계 모델에서 2개의 관련 있던 관계 변수(테이블) 간의 일관성(데이터 무결성)   
   ·   FOREIGN KEY 제약 조건
/3. 도메인 무결성: 특정 속성의 값이 그 속성이 정의된 도메인에 속한 원자값이어야 한다
/4. 사용자 정의 무결성: 속성 값들이 사용자가 정한 제약조건을 만족해야 한다' WHERE id = 596;
UPDATE theory_content SET body = '<label>FLSM (고정 길이 서브넷 마스크)</label>
하나의 주소 대역을 모두 동일한 크기로 쪼개서 사용하는 서브넷 마스크 방식 
<small>예) 256개의 IP를 64개씩 4개로 똑같이 분할

<label>CIDR 비트 변환 암기표</label>
· /25 = 128 (10000000)
· /26 = 192 (11000000)
· /27 = 224 (11100000)
· /28 = 240 (11110000)
· /29 = 248 (11111000)
· /30 = 252 (11111100)

<label>기출 유형별 계산 예시</label>
/1. 서브넷 마스크 값 구하기
  203.76.25.1/26 의 서브넷 마스크 값은?
· /26은 앞의 24비트가 255.255.255로 채워지고 남은 2비트가 호스트 자리로 이동함. 128 + 64 = 192이므로 정답은 255.255.255.192

/2. 서브넷 개수 및 가용 호스트 개수 구하기
  B클래스 주소를 서브넷 마스크 255.255.255.240으로 나눌 때 서브넷 수와 호스트 수는?
     · 서브넷 수: B클래스 기본(16비트)에서 남은 12비트를 썼으므로 2^12 = 4,096개
     · 호스트 수: 전체 32비트 중 남은 호스트 비트는 4비트. (2^4) - 2 = 14개
      ※ 네트워크 주소와 브로드캐스트 주소 2개는 항상 제외함 (-2 필수)

/3. 네트워크 주소 구하기 (AND 연산)
IP 주소 139.127.19.132, 서브넷 마스크 255.255.255.192일 때 네트워크 주소는?
     · IP의 마지막 자리 132를 2진수로 변환 -> 10000100
     · 마스크 마지막 자리 192를 2진수로 변환 -> 11000000
     · 두 값을 논리곱(AND) 연산 수행 -> 10000000 (=128)
     · 정답: 139.127.19.128' WHERE id = 529;
UPDATE theory_content SET body = '/1. 논리적 독립성: 논리적 구조 변경해도 응용 프로그램 무영향
/2. 물리적 독립성: 물리적 장치 변경해도 응용 프로그램 무영향' WHERE id = 89;
UPDATE theory_content SET body = '/1. 연관(Association): 실선 화살표 (양방향 생략)
/2. 의존(Dependency): 점선 화살표
/3. 집합(Aggregation): 포함하나 독립 [부분-◇전체]
/4. 포함(Composition): 생명주기 공유 [부분-◆전체]
/5. 일반화(Generalization): [구체-▷일반]
/6. 실체화(Realization): 빈 점선 화살표' WHERE id = 49;
UPDATE theory_content SET body = '/1. 조직형(Organic): 50KDSI 이하
/2. 반분리형(Semi-Detached): 300KDSI 이하
/3. 임베디드형(Embedded): 300KDSI 이상

<label>종류</label>
/1. 기본형(크기/유형만)
/2. 중간형(4특성 고려)
/3. 발전형(공정별 상세)' WHERE id = 67;
UPDATE theory_content SET body = '/1. 테스트 케이스 작성: 데이터/프로세스 흐름 분석하여 항목 도출
/2. 테스트 환경 구축: 일정/방법/절차를 송수신 기관과 협의
/3. 테스트 수행: 연계 프로그램 실행하여 시험 항목 진행
/4. 결과 검증: 수행 결과와 예상 결과 동일 여부 확인' WHERE id = 149;
UPDATE theory_content SET body = '/1. 형상 식별 : 관리할 대상 식별 후 번호 부여
/2. 형상 통제 : 형상통제위원회(CCB) 운영, 베이스라인 관리
/3. 형상 감사 : 무결성 평가
/4. 형상 기록 : 변경 이력 기록' WHERE id = 194;
UPDATE theory_content SET body = '/1. 요구사항 검토: 명세서 오류/표준 준수 여부 수작업 분석
  - 동료 검토: 작성자가 설명, 동료가 결함 발견
  - 워크스루: 사전 배포 후 짧은 검토 회의
  - 인스펙션: 작성자 제외 전문가가 결함 발견
/2. 프로토타이핑: 견본품으로 최종 결과물 예측
/3. 테스트 설계: 테스트 케이스로 테스트 가능 여부 검토
/4. CASE 도구: 일관성 분석으로 변경사항 추적/관리' WHERE id = 202;
UPDATE theory_content SET body = '/1. 컴포넌트 명세서 확인: 주요 기능 및 인터페이스 클래스 확인
/2. 인터페이스 명세서 확인: 세부 조건 및 기능 확인
/3. 일관된 기능 구현 정의: 기능/데이터 표준/설계서 기반 정의
/4. 기능 구현 정형화: 특정 H/W, S/W 비의존적 표준화' WHERE id = 215;
UPDATE theory_content SET body = '/1. 모듈화: 캡슐화로 강화
/2. 재사용성: 재사용 모듈 제공
/3. 확장성: 다형성 통한 확장
/4. 제어의 역흐름(IoC): 제어를 프레임워크에 위임

종류: 스프링, 전자정부, 닷넷' WHERE id = 75;
UPDATE theory_content SET body = '/1. 송신 시스템/모듈: 데이터 생성/변환하여 전송
/2. 수신 시스템/모듈: 수신 데이터 정제 후 DB에 적합하게 변환
/3. 중계 시스템: 내외부 시스템 간 연계 아키텍처
/4. 연계 데이터: 송수신 간 전송 데이터
/5. 네트워크: 송신/수신/중계 시스템 연결 통신망' WHERE id = 123;
UPDATE theory_content SET body = '<label>적용 영역</label>
/1. 네트워크: 스니핑 등 탈취/변조 방지, IPSec/SSL/S-HTTP 암호화
/2. 애플리케이션: SW 개발 보안 가이드 참조
/3. 데이터베이스: 접근 권한/프로시저/트리거 보안, 개인정보 암호화/익명화
/4. 데이터 무결성: 블록체인 기반 데이터 위·변조 방지 기술 적용 (P2P 분산 원장 활용)' WHERE id = 226;
UPDATE theory_content SET body = '/1. CLASP: SDLC 초기 단계 보안 강화. 개역평구취 프로세스. 운영 중 시스템 적용 용이
/2. SDL: MS사 의무 적용 프레임워크. pre/post-SDL 버전 테스트
/3. Seven Touchpoints: 검증된 보안 사례를 SDLC에 통합
/4. Open SAMM: 개방형 프레임워크. 설계/코드 리뷰, 보안 테스팅 3개 검증 활동
/5. BSIMM: 보안 활동 성숙도 측정 프레임워크' WHERE id = 376;
UPDATE theory_content SET body = '/1. DB: 클라에서 원격 DB 연결 (2-Tier)
/2. RPC: 원격 프로시저를 로컬처럼 호출
/3. MOM: 메시지 기반 비동기 전달, 이기종 데이터 동기
/4. TP-Monitor: 온라인 트랜잭션 처리/감시, 대량 사용자 빠른 응답
/5. ORB: CORBA 표준 객체 지향 미들웨어
/6. WAS: 동적 콘텐츠(JSP, 서블릿) 처리 서버 (Tomcat, Weblogic)' WHERE id = 236;
UPDATE theory_content SET body = '<label>TCP (Transmission Control Protocol)</label>
   · 신뢰성 있는 연결지향 프로토콜
/1. 신뢰성: 정확한 전달 보장
/2. 연결지향: 3-Way Handshake로 연결 설정
/3. 흐름 제어: 수신자 처리 속도에 맞춰 조절
/4. 혼잡 제어: 네트워크 혼잡 감지 후 조절
   · 헤더: Source/Destination Port, Seq No, Ack No, Flags, Window Size, Checksum

<label>UDP (User Datagram Protocol)</label>
   · 비신뢰성, 비연결형, 실시간 전송에 적합
/1. 비신뢰성: 전달 보장 안 함
/2. 비순서화: 순서 보장 안 함
/3. 실시간: 스트리밍/음성 통화 적합
/4. 단순 헤더: 오버헤드 적음
   · 헤더: Source/Destination Port, Length, Checksum' WHERE id = 516;
UPDATE theory_content SET body = '```sql
ON DELETE [CASCADE | SET NULL | RESTRICT]
ON UPDATE [CASCADE | SET NULL | RESTRICT]
```
/1. RESTRICT: 무결성 위배 시 연산 거절
/2. CASCADE: 참조하는 튜플도 함께 삭제
/3. SET NULL: 참조 튜플의 외래키에 NULL 삽입 (NOT NULL 시 거절)' WHERE id = 336;
UPDATE theory_content SET body = '/1. SQL 삽입(SQL Injection): DB에 SQL 삽입하여 데이터 유출/변조. 예약어·특수문자 필터링으로 방지
/2. 경로 조작 및 자원 삽입: 경로 조작하여 서버 자원 수정/삭제. 경로 순회 필터로 방지
/3. XSS: 웹페이지에 악성 스크립트 삽입. HTML 태그 제한, ''<'',''>'' 등 치환
/4. 운영체제 명령어 삽입: 외부 입력값으로 시스템 명령 실행 유도
/5. 위험한 형식 파일 업로드: 악성 스크립트 파일 업로드. 확장자 제한·파일명 암호화로 방지
/6. 신뢰되지 않는 URL 자동접속: 피싱 사이트 유도. 화이트리스트로 방지
/7. 메모리 버퍼 오버플로: 할당 범위 넘어선 위치에서 읽기/쓰기 시 발생' WHERE id = 382;
UPDATE theory_content SET body = '/1. 헝가리안: 자료형 접두어 (intScore, strName)
/2. 스네이크: 언더스코어 연결 (my_variable)
/3. 카멜: 첫 단어 소문자, 이후 대문자 (myVariable)
/4. 파스칼: 모든 단어 첫 글자 대문자 (MyVariable)' WHERE id = 425;
UPDATE theory_content SET body = '/1. 대칭 키(개인키): 동일 키로 암호화/복호화. 속도 빠름, 키 수 많음
/2. 비대칭 키(공개키): 공개키로 암호화, 비밀키로 복호화. 키 수 적음, 속도 느림
/3. 해시(일방향): 임의 길이 입력→고정 길이 출력. 복호화 불가' WHERE id = 393;
UPDATE theory_content SET body = '/1. 죽음의 핑: ICMP 패킷을 크게 만들어 과부하
/2. 스머핑: 출발지 IP를 공격대상으로 변조, 브로드캐스트 ICMP Echo로 과부하
/3. SYN Flooding: ACK 미발송, SYN만 보내 자원 고갈 (3-Way-Handshake 악용)
/4. 티어 드롭: 조작된 IP 패킷 조각으로 재조립 오류 유발
/5. 랜드 어택: 출발지=도착지 IP로 자기 자신에게 응답 유도
/6. UDP 플러딩: 대량 UDP를 임의 포트로 전송
/7. 봉크/보잉크: IP 패킷 재전송/재조합 오류 유발 (같은/빈 시퀀스 번호)' WHERE id = 397;
UPDATE theory_content SET body = '/1. 파워 목업: 파워포인트 + 목업 기능
/2. 발사믹 목업: 스케치 스타일
/3. 카카오 오븐: 프로토타이핑 도구
/4. UX핀
/5. 액슈어(Axure): 디스크립션까지 작성 가능
/6. 네이버 프로토나우: UI 디자인 프로토타이핑
/7. 인비전(InVision): 시안 업로드 후 인터랙션 적용
/8. 픽사에이트: 구글 인수, 모바일 앱 최적화
/9. 프레이머(Framer): 커피스크립트 기반' WHERE id = 253;
UPDATE theory_content SET body = '/1. 우선순위: 우선순위에 따라 할당 (같으면 FIFO)
/2. 기한부: 정해진 시간 내 완료 계획
/3. HRN: 응답률=(대기+서비스)/서비스. 대기 긴 프로세스 유리 (에이징)
/4. FIFO: 먼저 도착 순 할당. 가장 단순
/5. SJF: 수행시간 짧은 순 할당. 평균 대기 최소화, 기아 가능' WHERE id = 499;
UPDATE theory_content SET body = '/1. 참(True): 모든 입력값에 대해 기대 결과 제공 (오류 모두 검출)
/2. 샘플링: 특정 몇몇 입력값에 대해서만 결과 제공
/3. 휴리스틱: 일부는 정확한 결과, 나머지는 추정 (샘플링 개선)
/4. 일관성 검사: 변경 전후 결과값 동일 여부 확인' WHERE id = 299;
UPDATE theory_content SET body = '/1. 3C 분석: Customer, Company, Competitor 분석
/2. SWOT 분석: 강점/약점/기회/위협 분석
/3. 시나리오 플래닝: 다양한 시나리오로 불확실성 제거
/4. 사용성 테스트: 사용자가 직접 제품 사용
/5. 워크숍: 집단이 모여 아이디어 교환/검토' WHERE id = 259;
UPDATE theory_content SET body = '/1. ROLLUP: 소계 산출
/2. CUBE: 모든 값의 다차원 집계
/3. GROUPING SETS: 컬럼별 개별 집계 (순서 무관)
```sql
SELECT 기숙사, 학년, SUM(점수) FROM 점수 GROUP BY ROLLUP(기숙사, 학년);
SELECT 기숙사, 학년, SUM(점수) FROM 점수 GROUP BY CUBE(기숙사, 학년);
SELECT 기숙사, 학년, SUM(점수) FROM 점수 GROUP BY GROUPING SETS(기숙사, 학년, ());
```' WHERE id = 347;
UPDATE theory_content SET body = '/1. 생성(New): 프로세스 생성
/2. 준비(Ready): CPU 할당 대기
/3. 실행(Running): CPU 할당받아 실행 중
/4. 대기(Waiting): 입출력 등 이벤트 대기
/5. 완료(Terminated): 수행 완료' WHERE id = 494;
UPDATE theory_content SET body = '/1. 기능 요구사항: 시스템이 수행해야 하는 기능
/2. 비기능 요구사항: 성능/보안/품질 등 제약사항
/3. 사용자 요구사항: 사용자 관점
/4. 시스템 요구사항: 개발자 관점' WHERE id = 29;
UPDATE theory_content SET body = '/1. 회복(Recovery): 고의 실패 후 복구 확인
/2. 안전(Security): 불법 침입 보호 확인
/3. 성능(Performance): 응답 시간, 처리량 테스트
/4. 구조(Structure): 내부 논리 경로, 코드 복잡도 평가
/5. 회귀(Regression): 변경 코드에 새 결함 없음 확인
/6. 병행(Parallel): 변경/기존 SW에 동일 데이터 입력 후 결과 비교' WHERE id = 278;
UPDATE theory_content SET body = '/1. 구문(Statement): 모든 명령문 한 번 이상 수행
/2. 결정(Decision)=선택=분기(Branch): 전체 조건식 참/거짓 한 번씩
/3. 조건(Condition): 개별 조건식 참/거짓 한 번씩 (전체 영향 고려X)
/4. 조건/결정: 전체+개별 조건식 모두 참/거짓 한 번씩
/5. 변경 조건/결정(MC/DC): 개별 조건식이 전체에 독립적으로 영향
/6. 다중 조건: 모든 개별 조건식 조합 100% 보장 (2^N)
/7. 기본 경로: 맥케이브 순환복잡도 기반 모든 경로 테스트
/8. 제어 흐름: 제어 구조 그래프로 테스트
/9. 데이터 흐름: 데이터 사용 현황 추가 그래프로 테스트' WHERE id = 282;
UPDATE theory_content SET body = '/1. 암호화/보안: 콘텐츠 및 라이선스 암호화 보안
/2. 이기종 연동: 다양한 이기종 콘텐츠/단말기 간 DRM 연동
/3. 복잡성 및 비효율성: DRM 적용에 따른 복잡성 고려
/4. 최적화 암호화 알고리즘: 최적화된 알고리즘 적용
/5. 사용자 편의성: 편의성을 고려한 UI 제공' WHERE id = 546;
UPDATE theory_content SET body = '/1. 과정 추상화: 전반적 흐름만 파악
/2. 데이터 추상화: 데이터 구조의 대표적 표현
/3. 제어 추상화: 이벤트 절차의 대표적 표현

구현: 추상 클래스, 인터페이스' WHERE id = 474;
UPDATE theory_content SET body = '/1. 지식 기반(Something You Know): 기억 정보. 패스워드, 패스프레이즈, i-PIN
/2. 소유 기반(Something You Have): 소유물. 신분증, 토큰, 스마트카드, OTP
/3. 생체 기반(Something You Are): 생체 정보. 지문, 홍채, 얼굴, 음성, 정맥
/4. 특징 기반(Something You Do): 행동 정보. 서명, 동작
/5. 위치 기반(Somewhere You Are): 위치 적절성. 콜백, GPS, IP 기반' WHERE id = 406;
UPDATE theory_content SET body = '/1. 컴퓨팅 가상화: 하이퍼바이저로 물리서버 → 여러 가상서버
/2. 스토리지 가상화: 여러 물리 스토리지 → 하나의 논리 스토리지
/3. 플랫폼 가상화: HW 플랫폼 가상화로 다양한 OS 실행
/4. 리소스 가상화: CPU/메모리 가상화하여 효율 배분
/5. I/O 가상화: 입출력 장치를 여러 VM이 공유
/6. 컨테이너(Docker): OS 수준 가상화, 하이퍼바이저 없이 앱 격리 실행
/7. 분산 처리: 여러 컴퓨터를 하나의 시스템처럼 운영' WHERE id = 538;
UPDATE theory_content SET body = '/1. 형상 식별: 관리 대상에 이름/번호 부여, 계층 구조로 구분
/2. 버전 제어: 다른 버전의 형상 항목 생성/관리
/3. 형상 통제: 변경 요구 검토, 기준선(Baseline) 반영 조정
/4. 형상 감사: 기준선 무결성 평가(확인/검증/검열)
/5. 형상 기록: 식별/통제/감사 결과 기록 및 관리' WHERE id = 566;
UPDATE theory_content SET body = '/1. 우연적(Coincidental): 연관 없는 요소들
/2. 논리적(Logical): 유사 형태로 분류되는 요소들
/3. 시간적(Temporal): 특정 시간에 함께 처리
/4. 절차적(Procedural): 기능을 순차적으로 수행
/5. 통신적(Communicational): 동일 입출력으로 다른 기능 수행
/6. 순차적(Sequential): 출력이 다른 요소의 입력으로 사용
/7. 기능적(Functional): 모든 기능이 하나의 목적 수행' WHERE id = 172;
UPDATE theory_content SET body = '릴레이션 
1개: 셀렉트/프로젝트
2개: 조인/디비전

/1. 셀렉트(σ): σ조건(R) - 행 추출
/2. 프로젝트(π): π속성(R) - 열 추출
/3. 조인(⋈): R⋈S - 공통 속성으로 연결
/4. 디비전(÷): R÷S - S 모든 튜플 관련 R 반환' WHERE id = 98;
UPDATE theory_content SET body = '/1. 컴파일: 전체를 기계어로 번역 후 실행. 번역 느림, 실행 빠름 (C, C++)
/2. 인터프리터: 한 줄씩 해석 실행. 번역 빠름, 실행 느림 (Python, JS)
/3. 혼합형: 바이트코드 컴파일 후 가상 머신에서 인터프리트 (Java: javac→JVM)' WHERE id = 463;
UPDATE theory_content SET body = '/1. 이식성(Portability): 다른 환경 적용 용이성
  - [이적설대]: 적용성, 설치성, 대체성, 공존성
/2. 신뢰성(Reliability): 오류 없이 수행하는 정도
  - [신성고회]: 성숙성, 고장 허용성, 회복성
/3. 사용성(Usability): 이해/사용/재사용 의향 정도
  - [사이학운]: 이해성, 학습성, 운용성, 친밀성
/4. 유지보수성(Maintainability): 개선/확장 가능 정도
  - [유분변안시]: 분석성, 변경성, 안정성, 시험성
/5. 효율성(Efficiency): 기능 처리 속도
  - [효시자]: 시간 효율성, 자원 효율성
/6. 기능성(Functionality): 요구사항 만족 기능 제공 여부
  - [기적정상보호]: 적절성, 정밀성, 상호 운용성, 보안성, 준수성' WHERE id = 262;
UPDATE theory_content SET body = '<label>구성요소</label>
/1. 목 오브젝트: 조건부 입력 시 예정된 행위 수행 객체
/2. 테스트 스텁: 단순 기능 수행 더미 모듈 (하향식)
/3. 테스트 드라이버: 하위 모듈 호출/결과 도출 (상향식)
/4. 테스트 슈트: TC 집합
/5. 테스트 스크립트: 자동화 실행 절차 명세서
/6. 테스트 케이스: 입력값/실행조건/기대결과 명세서' WHERE id = 302;
UPDATE theory_content SET body = '/1. 순차 코드(Sequence): 일정 기준 일련번호 부여 (1,2,3 ...)
/2. 블록 코드(Block): 공통성 블록 구분 후 번호 부여 (구분 코드)
/3. 10진 코드(Decimal): 0~9 10진 분할 반복 (도서 분류식)
/4. 그룹 분류 코드: 대/중/소분류 후 번호 부여 (1-01-001)
/5. 연상 코드(Mnemonic): 명칭/약호 관련 문자/기호 이용 (TV-40)
/6. 표의 숫자 코드(Significant Digit): 물리적 수치 코드 적용 (유효 숫자)
/7. 합성 코드(Combined): 2개 이상 코드 조합 (KE-711)' WHERE id = 179;
UPDATE theory_content SET body = '/1. 미디에이터(Mediator): 중재자로 의존성 줄임
/2. 인터프리터(Interpreter): 언어 구문 해석
/3. 템플릿 메소드(Template Method): 상위 정의, 하위 구체화
/4. 옵서버(Observer): 상태 변화 시 의존 객체에 전달
/5. 비지터(Visitor): 처리 기능 분리, 클래스 방문 수행
/6. 커맨드(Command): 요청을 객체로 캡슐화, 서브 클래스 실행
/7. 이터레이터(Iterator): 내부 노출 없이 순차적 접근
/8. 체인 오브 리스폰서빌리티: 처리 못하면 연결 객체로 전달
/9. 스테이트(State): 상태 캡슐화, 상태별 동작 다르게 처리
/10. 스트래티지(Strategy): 알고리즘 캡슐화, 전략 선택 사용
/11. 메멘토(Memento): 특정 시점 상태 객체화, 되돌리기 제공' WHERE id = 185;
UPDATE theory_content SET body = '/1. 암호화: PKI, 전자서명 등 콘텐츠 암호화
/2. 키 관리: 암호화 키 저장/분배 기술
/3. 식별 기술: DOI(디지털 저작물 번호 부여), URI(인터넷 자원 식별 주소)
/4. 저작권 표현: XrML(권리 조건 XML 마크업), MPEG-21(멀티미디어 표준)
/5. 인증: SSO(한 번 인증으로 여러 시스템 로그인)
/6. 정책 관리: XML(마크업 언어), CMS(콘텐츠 생산~폐기 관리)
/7. 암호화 파일 생성: Pre-packaging(등록 즉시 암호화), On-the-fly(요청 시 암호화)
/8. 크랙 방지: 코드 난독화(역공학 방지), Secure DB(DB 파일 암호화)' WHERE id = 556;
UPDATE theory_content SET body = '<label>라우팅 알고리즘</label>
/1. 거리-벡터: 인접 라우터와 정보 교환, 벨만-포드 알고리즘
/2. 링크-상태: 모든 라우터에 링크 상태 전달, 다익스트라 알고리즘

<label>라우팅 프로토콜 분류</label>
· IGP (내부 라우팅 프로토콜): 동일한 자율 시스템(AS) 내부에서 라우팅 정보를 교환 (RIP, OSPF)
    · OSPF: 링크 상태 알고리즘 기반, 대규모 네트워크에 적합, 홉 수 제한 없음
· EGP / BGP (외부 라우팅 프로토콜): 서로 다른 자율 시스템(AS) 간에 라우팅 정보를 교환

<label>대표 프로토콜</label>
/1. RIP: 내부, 벨만-포드, 홉 최대 15, UDP 520, 30초마다 공유
/2. OSPF: 내부, 다익스트라, 홉 무제한, 링크 변화 시에만 전달
/3. BGP: 외부, AS간 경로 교환, 경로 벡터 알고리즘
' WHERE id = 512;
UPDATE theory_content SET body = '/1. 버퍼 오버플로우: 버퍼 크기 초과 데이터로 프로세스 흐름 변경
    · 스택: 복귀주소 변경 / 힙: 데이터 오염
    · 대응: 스택가드, 스택쉴드, ASLR, 안전한 함수, 실행 제한
/2. 패스워드 크래킹 (사무패레): 사전/무차별/하이브리드/레인보우 테이블
/3. IP 스푸핑: IP 위조하여 정보 탈취
/4. ARP 스푸핑: MAC 주소 위장하여 스니핑
/5. DNS 스푸핑: DNS 캐시 조작 (=DNS 캐시 포이즈닝)
/6. 공급망 공격: 개발사 코드 수정 또는 배포 서버 파일 변경
/7. 레이스 컨디션: 임시 파일 생성 시 심볼릭 링크 끼어들기
/8. 포맷 스트링: 포맷 스트링 함수 취약점 이용
/9. 이블 트윈: 합법 Wifi로 위장하여 정보 탈취
/10. 포트 스캐닝: 활성화 포트 확인
/11. MITM: 통신 중간 침입하여 도청' WHERE id = 402;
UPDATE theory_content SET body = '/1. 도메인: 속성이 가질 수 있는 원자값의 집합
/2. 스키마: DB의 구조/제약조건 정보 구조
/3. 테이블: 데이터 저장 공간 (=릴레이션, =엔터티)
/4. 뷰: 기본 테이블에서 유도되는 가상 테이블
/5. 인덱스: 검색 시간 단축용 보조 데이터 구조' WHERE id = 326;
UPDATE theory_content SET body = '/1. 구문 (Syntax): 데이터의 형식(Format), 부호화(Coding), 신호 레벨 등을 규정
/2. 의미 (Semantic): 협조 제어 및 에러 처리를 위한 제어 정보 규정 (무엇을 할 것인가)
/3. 타이밍 (Timing): 통신 속도 조절 및 메시지의 순서 제어 (언제 할 것인가)' WHERE id = 582;
UPDATE theory_content SET body = '/1. <label>물리 계층(Physical) - 전기적 신호 변환/전송</label>
   · 단위: 비트
   · 장비: 허브, 리피터
   · 프로토콜: RS-232C

/2. <label>데이터링크 계층(Data Link) - 인접 노드 간 오류/흐름/회선 제어</label>
   · 단위: 프레임
   · 장비: L2 스위치, 브릿지, NIC, 스위칭 허브
   · 프로토콜: HDLC, PPP, Frame Relay, ATM

   · <label>에러 검출 및 제어</label>
· CRC (순환 중복 검사): 다항식 코드를 사용하는 대표적인 데이터링크 계층의 에러 검출 기술
· 패리티 비트 (Parity Bit): 1의 개수(짝수/홀수)를 맞춰 에러를 검출하는 가장 단순한 방식
· 해밍 코드 (Hamming Code): 에러를 검출할 뿐만 아니라 스스로 수정까지 가능한 코드
· FEC (전방 에러 수정): 송신측이 에러 정정 코드를 함께 보내 수신측이 스스로 에러를 수정하는 방식
· BEC (후방 에러 수정): 에러 발생 시 송신측에 재전송(ARQ)을 요청하여 에러를 수정하는 방식

      ·  <label> HDLC 전송 모드</label>
   · 1. 프레임 종류 (제어부 첫 비트 구조로 구분)
       ·  정보(I) 프레임: 사용자 데이터 전송에 사용 (첫 비트 0 / Seq, Next, P/F 필드 가짐)
       ·  감독(S) 프레임: 오류 제어와 흐름 제어 및 응답 수행 (첫 두 비트 10 / Next 필드만 존재)
       ·   비번호(U) 프레임: 순서 번호가 없으며 링크 설정/관리 수행 (첫 두 비트 11 / 5비트로 종류 구분)
     · 2. 전송 모드 (구조 및 전송 주도권 기준)
       ·  NRM (정규 응답 모드): 주국이 전송 주도, 종국은 허가를 받아야만 전송 (불균형)
       ·  ARM (비동기 응답 모드): 종국이 주국의 허가 없이도 전송 시작 가능 (불균형)
       ·  ABM (비동기 균형 모드): 두 호스트 모두 혼합국, 누구나 동등하게 전송 주도 (균형, 점대점)

/3. <label>네트워크 계층(Network) - 최적 경로 설정(라우팅)</label>
   · 단위: 패킷
   · 장비: 라우터, L3 스위치, 게이트웨이
   · 프로토콜: IP, ARP(IP→MAC), RARP(MAC→IP), ICMP(패킷 오류 알림), IGMP(멀티캐스트)

/4. <label>전송 계층(Transport) - 종단 간(End-to-End) 신뢰성 있는 전송</label>
   · 단위: 세그먼트
   · 장비: L4 스위치
   · 프로토콜: TCP, UDP

/5. <label>세션 계층(Session) - 송수신 세션 설정/유지/동기화</label>
   · 프로토콜: RPC, NetBIOS, SSH, SSL/TLS

/6. <label>표현 계층(Presentation) - 데이터 형식 변환/암호화/압축</label>
   · 프로토콜: JPEG, MPEG

/7. <label>응용 계층(Application) - 사용자에게 서비스 제공</label>
   · 프로토콜: HTTP, HTML, Hypertext, FTP, SMTP(메일 전송), POP3(메일 수신/로컬), IMAP(메일 수신/서버), Telnet' WHERE id = 508;
UPDATE theory_content SET body = '<label>데이터 종류 </label>
  · 인터페이스 표준 목록, 송수신 데이터 항목, 공통 코드

<label>표준 항목</label>
/1. 시스템 공통부: 연동 시 공통 정보(IF ID, 전송 시스템, 서비스 코드, 응답 결과, 장애 정보)
/2. 거래 공통부: 데이터 처리 시 필요 정보(직원, 승인자, 기기, 매체 정보)' WHERE id = 213;
UPDATE theory_content SET body = '   /1. Cookie: 웹 브라우저에 저장되는 데이터 조각으로 세션 유지에 활용
   /2. JWT (JSON Web Token): 인증에 필요한 정보들을 암호화하여 담은 웹 토큰
   /3. SAML: 인증 및 인가 데이터를 안전하게 교환하기 위한 XML 기반 표준
   /4. OAuth: 제3의 애플리케이션에 권한을 위임하기 위한 개방형 표준 프로토콜
   · 사용자가 새로운 사이트에 가입하지 않고 평소에 이용하던 서비스의 계정으로 로그인할 수 있게 해주는 기술
   /5. OIDC (OpenID Connect): OAuth 2.0 프로토콜 기반의 ID 인증 레이어
   /6. SSO (Single Sign-On): 한 번의 인증으로 여러 시스템에 접근할 수 있는 기술
   /7. accessToken / Refresh Token: 각각 자원 접근 및 토큰 재발급을 위한 인증 토큰
   /8. Authentication: 정당한 사용자인지 확인하는 인증 과정 전반
   /9. NFT: 블록체인 기반의 대체 불가능한 토큰' WHERE id = 585;
UPDATE theory_content SET body = '/1. 방화벽 (Firewall): 네트워크 트래픽을 모니터링하여 접근을 허용하거나 차단하는 기본 장벽
/2. IDS (침입 탐지): 비인가 침입을 실시간 탐지 (패턴 기반의 오용 탐지, 비정상 행위 기반의 이상 탐지)
/3. IPS (침입 방지): 침입을 실시간으로 탐지하고 차단까지 수행 (방화벽 + IDS)
/4. WAF (웹 방화벽): 웹 애플리케이션 특화 보안으로 XSS, SQL Injection 등 웹 공격 차단
/5. WIPS (무선 침입 방지): 비인가 무선 단말기(AP)의 접속을 실시간으로 탐지하고 차단
/6. VPN (가상 사설망): 공중망을 전용선처럼 안전하게 사용하는 보안 네트워크 서비스
/7. NAC (네트워크 접근 제어): MAC 주소를 기반으로 인증된 내부 사용자 및 단말기만 접속 허용
/8. DLP (데이터 유출 방지): 사내 기업의 주요 기술 및 기밀 자료가 외부로 유출되는 것을 차단
/9. ESM (통합 보안 관리): 서로 다른 보안 장비들의 로그와 이벤트를 하나로 모아 통합 관리
/10. UTM (통합 위협 관리): 방화벽, IDS/IPS, VPN, 안티바이러스 등을 장비 하나로 통합 제공
/11. Secure OS: 운영체제(OS) 커널 자체에 보안 기능을 추가하여 보안 결함을 근본적으로 차단
/12. Anti-Spam: 메일 서버 앞단에서 스팸 메일, 바이러스, 악성 첨부파일을 필터링하고 유출 방지
/13. ISMS (정보보호 관리체계): 정보자산 보호를 위한 종합적 관리 체계의 적합성을 평가하는 인증 제도
/14. SIEM: 다양한 보안 장비의 로그 및 이벤트를 통합 관리하고 실시간으로 분석하는 시스템
/15. TrustZone (트러스트존): 프로세서 내에 보안 영역과 일반 영역을 격리하여 관리하는 하드웨어 기반 보안 기술' WHERE id = 409;

UPDATE coding_theory SET content = '## 라이브러리의 개념
자주 사용되는 기능을 미리 구현하여 모아 놓은 집합체
   · 개발 시간 단축, 코드 품질 향상

## 라이브러리의 구성
암기법: 도설샘
/1. 도움말: 사용 방법 문서
/2. 설치 파일: 설치용 파일
/3. 샘플 코드: 활용 예제

## 모듈 (Module)
변수·함수 등을 모아둔 파일
```python
# Python 모듈 사용
import math
print(math.sqrt(16))   # 4.0

from math import pi
print(pi)   # 3.141592...

import math as m
print(m.ceil(3.2))  # 4
```

## 패키지 (Package)
모듈을 디렉토리 구조로 계층 관리하는 라이브러리
```python
# Python 패키지
import 패키지.모듈
from 패키지.모듈 import 함수
```
```java
// Java 패키지
package com.example;
import java.util.ArrayList;
```

## Java의 컬렉션 자료형
/1. ArrayList: 순서 있는 리스트. add/remove/get
/2. LinkedList: 노드 기반, 삽입/삭제 빈번 시 유리
/3. HashMap: 키-값 쌍. put/remove/get
/4. HashSet: 중복 무시, 순서 없음. add/remove
```java
import java.util.*;

ArrayList<String> list = new ArrayList<>();
list.add("A");
list.add("B");
System.out.println(list.get(0));  // A

HashMap<String, Integer> map = new HashMap<>();
map.put("점수", 90);
System.out.println(map.get("점수"));  // 90

HashSet<Integer> set = new HashSet<>();
set.add(1); set.add(2); set.add(1);
System.out.println(set);  // [1, 2]
```' WHERE id = 73;
UPDATE coding_theory SET content = '## 증감 연산자
전위(++x/--x) - 먼저 증감 후 문장 실행
후위(x++/x--) - 문장 먼저 실행 후 증감
```c
int a = 3;
printf("%d\n", ++a);  // 4 (먼저 증가)
printf("%d\n", a++);  // 4 (출력 후 증가)
printf("%d\n", a);    // 5
```

## 산술 연산자
+: 덧셈, -: 뺄셈, *: 곱셈, /: 나눗셈(몫), %: 나머지
   · 정수끼리 나누면 정수
   · <small> 7/2=3, 7%2=1
```c
int a = 11, b = 4;
printf("%d %d\n", a/b, a%b);  // 2 3
// 실수 결과를 얻으려면 캐스팅
printf("%.1f\n", (float)a/b); // 2.8
```

## 관계 연산자
>, <, >=, <=, ==(같다), !=(다르다)
   · 결과는 참(1) 또는 거짓(0)
```c
int a = 7, b = 4;
printf("%d\n", a > b);   // 1 (참)
printf("%d\n", a == b);  // 0 (거짓)
printf("%d\n", a != b);  // 1 (참)
```

## 논리 연산자
&&(AND): 둘 다 참이면 참
||(OR): 하나라도 참이면 참
!(NOT): 참↔거짓 반전
```c
int a = 1, b = 0;
printf("%d\n", a && b);  // 0
printf("%d\n", a || b);  // 1
printf("%d\n", !a);      // 0
```

## 삼항 연산자
조건식 ? 참일때값 : 거짓일때값
```c
int a = 8, b = 3;
int big = (a > b) ? a : b;
printf("%d\n", big);  // 8
```

## 진수 변환
2→10진수: 각 자릿수에 2^n 곱하여 합산
   · <small> 1011(2)=11
10→2진수: 2로 나눠 나머지를 역순으로
   · <small> 13=1101(2)
8진수: 2진수 3자리씩 묶음
16진수: 2진수 4자리씩 묶음
```c
int n = 29;
printf("10진수: %d\n", n);   // 29
printf("8진수: %o\n", n);    // 35
printf("16진수: %x\n", n);   // 1d
// 29 = 11101(2) = 35(8) = 1d(16)
```

## 변수 표기법
/1. 헝가리안: 자료형 접두어 (intScore, strName)
/2. 스네이크: 언더스코어 연결 (my_variable)
/3. 카멜: 첫 단어 소문자, 이후 대문자 (myVariable)
/4. 파스칼: 모든 단어 첫 글자 대문자 (MyVariable)' WHERE id = 39;
UPDATE coding_theory SET content = '## 프로그래밍 언어 분류 (실행 방식)
/1. 명령형(절차형): 순차적 명령 수행
/2. 객체지향: 객체 간 상호작용, 캡슐화·상속·다형성
/3. 함수형: 수학적 함수 조합, 순수 함수(부작용 없음)
/4. 논리형: 논리적 추론 기반, 규칙·사실 정의 후 질의

## 절차적 프로그래밍 언어
포트란(FORTRAN): 과학 기술 계산용
C: 시스템 프로그래밍 범용
알골(ALGOL): 알고리즘 기술
베이직(BASIC): 초보자 교육용

## 객체지향 프로그래밍 언어
암기법: 씨씨자델
C++: C에 객체지향 추가
C#: MS 개발 객체지향
Java: 플랫폼 독립, JVM 위에서 실행
Delphi: Object Pascal 기반

## 선언형 언어
함수형: LISP(리스트 처리, AI), Haskell(순수 함수형)
논리형: Prolog(논리 추론, AI)
특수: SQL(DB 질의)

## 스크립트 언어
암기법: 피피피자스
컴파일 없이 인터프리터로 실행
PHP: 서버 사이드 웹
Perl: 텍스트 처리
Python: 범용, 간결 문법
JavaScript: 클라이언트 사이드 (Node.js로 서버도 가능)

## 프로그래밍 구현 기법
/1. 컴파일: 전체를 기계어로 번역 후 실행. 번역 느림, 실행 빠름 (C, C++)
/2. 인터프리터: 한 줄씩 해석 실행. 번역 빠름, 실행 느림 (Python, JS)
/3. 혼합형: 바이트코드 컴파일 후 가상 머신에서 인터프리트 (Java: javac→JVM)
```c
// 컴파일 언어 (C) - 전체 번역 후 실행
gcc main.c -o main
./main
```
```python
# 인터프리터 언어 (Python) - 한 줄씩 실행
python main.py
```
```java
// 혼합형 (Java) - 바이트코드 → JVM
javac Main.java   // 컴파일 → Main.class
java Main         // JVM에서 실행
```' WHERE id = 72;
UPDATE coding_theory SET content = '## 클래스 정의
   · 객체를 만들기 위한 설계도 
속성(변수)+행위(메서드) 정의
```java
class Student {
    String name;         // 속성
    int age;

    void study() {       // 메서드
        System.out.println(name + " 공부중");
    }
}

Student s = new Student();
s.name = "Kim";
s.age = 20;
s.study();  // Kim 공부중
```

## 접근 제어자
/1. public(+): 모든 클래스에서 접근 가능
/2. protected(#): 같은 패키지 + 상속 하위 클래스
/3. default(~): 같은 패키지 내에서만 (Java 전용)
/4. private(-): 같은 클래스 내에서만
```java
class Account {
    private int balance = 0;      // 외부 접근 불가

    public void deposit(int m) {  // 외부 접근 가능
        balance += m;
    }
    public int getBalance() {
        return balance;
    }
}
```' WHERE id = 51;
UPDATE coding_theory SET content = '/1. 명령형(절차형): 순차적 명령 수행
/2. 객체지향: 객체 간 상호작용, 캡슐화·상속·다형성
/3. 함수형: 수학적 함수 조합, 순수 함수(부작용 없음)
/4. 논리형: 논리적 추론 기반, 규칙·사실 정의 후 질의' WHERE id = 71;
UPDATE coding_theory SET content = '## 객체지향 프로그래밍의 개념
현실 세계 사물을 객체로 모델링하여 객체 간 상호작용으로 프로그래밍
   · 재사용성·유지보수성·확장성 향상

## 객체지향 프로그래밍의 구성 요소
암기법: 객클메
/1. 객체: 개체+속성+메서드로 이루어진 인스턴스. 클래스로부터 생성된 실체
/2. 클래스: 객체의 설계도. 속성(변수)+행위(메서드) 정의
/3. 메서드: 객체 간 통신 수단, 메시지를 통해 호출
```java
class Car {               // 클래스 (설계도)
    String model;          // 속성
    void drive() { }       // 메서드
}
Car myCar = new Car();    // 객체 (실체)
myCar.model = "K5";
myCar.drive();            // 메시지 전달
```

## 캡슐화 (Encapsulation)
데이터+기능을 하나로 묶고 내부 구현을 숨기는 것
   · 접근 제어자로 정보 은닉 구현
장점: 데이터 보호, 내부 변경 시 외부 영향 최소화, 유지보수성 향상
```java
class Account {
    private int balance;       // 은닉

    public void deposit(int m) {
        if (m > 0) balance += m;  // 유효성 검사
    }
    public int getBalance() {
        return balance;
    }
}
```

## 상속 (Inheritance)
상위 클래스의 속성·메서드를 하위 클래스가 물려받는 것
   · 재사용성 향상, 계층 구조 형성
단일 상속: 부모 하나
다중 상속: 부모 여럿 (C++, Python 지원, Java 미지원→interface로 대체)
```java
class Animal { void eat() {} }
class Dog extends Animal {  // 단일 상속
    void bark() {}
}
```
```python
class A: pass
class B: pass
class C(A, B): pass  # 다중 상속 (Python 가능)
```

## 다형성 (Polymorphism)
같은 이름의 메서드가 상황에 따라 다르게 동작
   · 오버로딩(정적): 같은 이름, 다른 매개변수 → 컴파일 시 결정
   · 오버라이딩(동적): 상위 메서드 재정의 → 실행 시 결정
```java
// 오버라이딩 (동적 다형성)
Animal a = new Dog();  // 부모 타입으로 참조
a.sound();  // Dog의 sound() 실행
```

## 추상화 (Abstraction)
불필요한 세부사항 제거, 핵심만 추출하여 표현
/1. 과정 추상화: 전반적 흐름만 파악
/2. 데이터 추상화: 데이터 구조의 대표적 표현
/3. 제어 추상화: 이벤트 절차의 대표적 표현
   · 구현: 추상 클래스, 인터페이스
```java
abstract class Shape {
    abstract double area();  // 추상화
}
class Circle extends Shape {
    double r;
    double area() { return 3.14 * r * r; }
}
```' WHERE id = 74;

COMMIT;
