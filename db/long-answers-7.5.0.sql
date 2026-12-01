-- 7.5.0: 보기 상한 40자 → 100자.
-- 2×2 보기(두 가지를 짝지어 고르기)처럼 검수받은 문장을 줄이지 않고 그대로 싣기 위해서다.
-- 화면은 보기 길이에 맞춰 글자 크기를 줄인다(components/swipe/SwipeGame.tsx의 data-length, app/swipe.css).
alter table public.cards drop constraint if exists choice_shape;
alter table public.cards add constraint choice_shape check (
  kind <> 'choice' or (
    cardinality(wrong) = 3
    and char_length(answer) <= 100
    and answer <> all (wrong)
    and wrong[1] <> wrong[2] and wrong[1] <> wrong[3] and wrong[2] <> wrong[3]
    and char_length(explanation) > 10
  )
);
