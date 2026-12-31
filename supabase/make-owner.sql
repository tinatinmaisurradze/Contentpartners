-- Run after you create the accounts (Authentication > Users > Add user). Put both emails in the quotes.
insert into public.owners (user_id) select id from auth.users where email in ('ANI-EMAIL@example.com', 'MEGI-EMAIL@example.com') on conflict do nothing;
select count(*) as owners from public.owners;  -- should say 2 (or 1 if they share one account)
