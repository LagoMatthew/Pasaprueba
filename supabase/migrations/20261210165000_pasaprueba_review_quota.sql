create schema if not exists pasaprueba_internal;
revoke all on schema pasaprueba_internal from public;
grant usage on schema pasaprueba_internal to anon;
create table pasaprueba_internal.review_config (secret text not null);
revoke all on pasaprueba_internal.review_config from public, anon, authenticated;
insert into pasaprueba_internal.review_config values (replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''));
create table pasaprueba_internal.review_quota (
 day date not null, bucket text not null check (length(bucket) <= 64), used integer not null default 0, primary key (day,bucket)
);
revoke all on pasaprueba_internal.review_quota from public, anon, authenticated;
create function pasaprueba_internal.reserve_review(p_secret text, p_client text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'UTC')::date;
begin
 if p_secret is null or p_client is null or p_client !~ '^[0-9a-f]{64}$' or not exists
  (select 1 from pasaprueba_internal.review_config where secret = p_secret) then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(1248174241);
 if coalesce((select used from pasaprueba_internal.review_quota where day=d and bucket='total'),0) >= 60
 or coalesce((select used from pasaprueba_internal.review_quota where day=d and bucket=p_client),0) >= 5 then return false; end if;
 insert into pasaprueba_internal.review_quota(day,bucket,used) values (d,'total',1),(d,p_client,1)
 on conflict(day,bucket) do update set used=pasaprueba_internal.review_quota.used+1 where pasaprueba_internal.review_quota.day=d;
 return true;
end $$;
revoke all on function pasaprueba_internal.reserve_review(text,text) from public;
grant execute on function pasaprueba_internal.reserve_review(text,text) to anon;
create function public.pasaprueba_reserve_review(p_secret text,p_client text)
returns boolean language sql security invoker set search_path = '' as $$
 select pasaprueba_internal.reserve_review(p_secret,p_client);
$$;
revoke all on function public.pasaprueba_reserve_review(text,text) from public;
grant execute on function public.pasaprueba_reserve_review(text,text) to anon;