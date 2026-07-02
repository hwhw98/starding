-- theory_quiz 223/228 중복 문제 정리
-- 223: section_id=82 ((4) DML-SELECT 연결됨), [보기] 문구 포함 → 유지
-- 228: section_id=null (미연결), [보기] 문구 누락 → 삭제 대상
-- (사용자 확인 완료: 228 삭제)

DELETE FROM theory_quiz WHERE id = 228 AND chapter_id = 228;
