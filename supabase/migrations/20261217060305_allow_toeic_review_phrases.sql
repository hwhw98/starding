-- Accept a multiword expression as the same kind of review item as a word.
-- Preserve all existing rows and account-scoped RLS policies.
alter table public.toeic_review_items
  drop constraint toeic_review_items_word_check,
  add constraint toeic_review_items_word_check
  check (word ~ $phrase$^[a-z]+([ '-][a-z]+)*$$phrase$ and char_length(word) <= 100);
