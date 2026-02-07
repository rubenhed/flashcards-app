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
