\set ON_ERROR_STOP 0
\set o '(select id from auth.users where email=''owner@example.com'')'
\set f '(select id from auth.users where email=''friend@example.com'')'
select id as o from auth.users where email='owner@example.com' \gset
select id as f from auth.users where email='friend@example.com' \gset
insert into docs(user_id,id,data) values(:'o','t','{"s":"owner secret"}'),(:'f','t','{"s":"friend secret"}');
\echo -- as friend: sees only own (1), cannot write owner (error), update/delete of owner = 0, not admin, admins table denied
begin; set local role authenticated; select set_config('request.jwt.sub',:'f',true) \g /dev/null
select count(*), min(data->>'s') from docs; select is_admin();
update docs set data='{}' where user_id=:'o'; delete from docs where user_id=:'o';
savepoint a; insert into docs(user_id,id,data) values(:'o','x','{}'); rollback to a;
update docs set user_id=:'o' where id='t'; rollback to a;
select * from admins; rollback to a; insert into admins values(:'f'); rollback to a;
insert into suggestions(user_id,items) values(:'f','[{"t":"hi"}]'); commit;
\echo -- as owner: sees only own docs (1), but the suggestion (1)
begin; set local role authenticated; select set_config('request.jwt.sub',:'o',true) \g /dev/null
select count(*), min(data->>'s') from docs; select count(*) from suggestions; commit;
\echo -- signed out: denied
begin; set local role anon; select count(*) from docs; rollback;
delete from docs where id='t'; delete from suggestions;
