-- Fictional demo teams for local/preview discovery testing.
-- Non-working placeholder phone values are intentionally used.
insert into public.teams (name, captain, phone, players, visibility, join_status, is_demo, created_at)
select seed.name, seed.captain, '0000000000', '{}'::text[], 'public', 'open', true,
       now() - (seed.age_days || ' days')::interval
from (values
  ('صقور شندي', 'محمد الطيب', 1),
  ('نجوم النيل', 'عمر خالد', 2),
  ('فرسان الشمال', 'مصعب أحمد', 3),
  ('شباب السوق', 'سامي عبد الله', 4),
  ('النسور الخضر', 'أنس يوسف', 5),
  ('أصدقاء الملعب', 'طارق حسن', 6),
  ('البرق الرياضي', 'بدر الدين علي', 7),
  ('الرواد', 'إيهاب محمود', 8),
  ('الكواسر', 'معتز عثمان', 9)
) as seed(name, captain, age_days)
where not exists (
  select 1 from public.teams existing where existing.name = seed.name
);
