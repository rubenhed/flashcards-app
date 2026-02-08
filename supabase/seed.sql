-- Profile (update existing)
update profiles set username = 'ruben'
where id = '1a3d6804-f1f3-4ec9-9ac8-de7be57365c2';

-- Decks
insert into decks (user_id, name, description) values
  ('1a3d6804-f1f3-4ec9-9ac8-de7be57365c2', 'Spanish Basics', 'Common Spanish words and phrases'),
  ('1a3d6804-f1f3-4ec9-9ac8-de7be57365c2', 'JavaScript', 'JS concepts and syntax'),
  ('1a3d6804-f1f3-4ec9-9ac8-de7be57365c2', 'World Capitals', 'Countries and their capitals');

-- Spanish cards
insert into cards (deck_id, front, back)
select d.id, v.front, v.back
from decks d
cross join (values
  ('Hello', 'Hola'),
  ('Goodbye', 'Adiós'),
  ('Thank you', 'Gracias'),
  ('Please', 'Por favor'),
  ('Good morning', 'Buenos días')
) as v(front, back)
where d.name = 'Spanish Basics';

-- JavaScript cards
insert into cards (deck_id, front, back)
select d.id, v.front, v.back
from decks d
cross join (values
  ('What is a closure?', 'A function that has access to variables from its outer scope'),
  ('let vs const', 'let can be reassigned, const cannot'),
  ('What does === do?', 'Strict equality - compares value and type'),
  ('What is hoisting?', 'Variables and functions are moved to the top of their scope')
) as v(front, back)
where d.name = 'JavaScript';

-- World Capitals cards
insert into cards (deck_id, front, back)
select d.id, v.front, v.back
from decks d
cross join (values
  ('France', 'Paris'),
  ('Japan', 'Tokyo'),
  ('Australia', 'Canberra'),
  ('Brazil', 'Brasília'),
  ('Canada', 'Ottawa')
) as v(front, back)
where d.name = 'World Capitals';

-- Card progress (spaced repetition mock data)
-- Mix of: reviewed cards at various stages, overdue cards, and new cards (no row = new)
insert into card_progress (user_id, card_id, ease_factor, interval, next_review_at, last_reviewed_at, review_count)
select
  '1a3d6804-f1f3-4ec9-9ac8-de7be57365c2',
  c.id,
  v.ease_factor,
  v.interval,
  v.next_review_at,
  v.last_reviewed_at,
  v.review_count
from cards c
join decks d on d.id = c.deck_id
join (values
  -- Spanish: 'Hello' — well-learned, not due yet
  ('Spanish Basics', 'Hello',       2.6,  15, now() + interval '10 days', now() - interval '5 days',  5),
  -- Spanish: 'Goodbye' — overdue by 2 days
  ('Spanish Basics', 'Goodbye',     2.5,   6, now() - interval '2 days',  now() - interval '8 days',  2),
  -- Spanish: 'Thank you' — due today
  ('Spanish Basics', 'Thank you',   2.3,   3, now(),                      now() - interval '3 days',  3),
  -- Spanish: 'Please' and 'Good morning' have NO progress rows → new cards

  -- JavaScript: 'What is a closure?' — struggling, low ease factor
  ('JavaScript',     'What is a closure?', 1.5, 1, now() - interval '1 day', now() - interval '2 days', 4),
  -- JavaScript: 'let vs const' — just learned, due tomorrow
  ('JavaScript',     'let vs const',       2.5, 1, now() + interval '1 day', now(),                     1)
  -- JavaScript: other 2 cards have NO progress rows → new cards
) as v(deck_name, card_front, ease_factor, interval, next_review_at, last_reviewed_at, review_count)
  on d.name = v.deck_name and c.front = v.card_front;
