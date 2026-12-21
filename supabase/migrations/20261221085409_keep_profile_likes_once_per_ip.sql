-- Preserve existing likes and the RPC signature used by older clients.
-- New likes have no cancellation receipt. No existing rows are removed.
alter table portfolio_private.profile_likes alter column receipt_tag drop not null;

create or replace function portfolio_private.profile_reaction(p_action text, p_receipt uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $body$
declare
  headers jsonb := nullif(current_setting('request.headers',true),'')::jsonb;
  addr inet;
  secret_key bytea;
  address_tag bytea;
  state text;
  total bigint;
  added boolean := false;
begin
  if auth.uid() is not null then
    raise insufficient_privilege;
  end if;
  if p_action is null or p_action not in ('status','like') then
    raise exception 'Invalid reaction' using errcode = '22023';
  end if;
  begin
    addr := nullif(headers->>'cf-connecting-ip','')::inet;
  exception when invalid_text_representation then
    addr := null;
  end;
  if addr is not null then
    if addr <<= inet '::ffff:0:0/96' then
      addr := inet '0.0.0.0' + (addr - inet '::ffff:0:0');
    end if;
    select s.secret into strict secret_key from portfolio_private.profile_like_secret s;
    address_tag := extensions.hmac(convert_to('ip/' || host(addr),'UTF8'),secret_key,'sha256');
    if p_action = 'like' then
      insert into portfolio_private.profile_likes (ip_tag) values (address_tag)
      on conflict (ip_tag) do nothing;
      added := found;
    end if;
  end if;
  select count(*), case
      when address_tag is null then 'unknown'
      when bool_or(ip_tag = address_tag) then 'mine'
      else 'open' end
    into total,state from portfolio_private.profile_likes;
  return jsonb_build_object('total', total, 'state', state, 'added', added);
end;
$body$;
-- Run inside a subtransaction so no synthetic votes, headers or secrets can survive.
do $verify$
declare
  baseline bigint;
  r jsonb;
  original_receipt uuid := gen_random_uuid();
begin
  begin
    perform set_config('request.headers','{"cf-connecting-ip":"192.0.2.17"}',true);
    r := public.portfolio_profile_like('status');
    baseline := (r->>'total')::bigint;
    if r->>'state' is distinct from 'open' then raise exception 'Test IP is unavailable'; end if;
    r := public.portfolio_profile_like('like', original_receipt);
    if (r->>'total')::bigint <> baseline+1 or not (r @> '{"state":"mine","added":true}') then
      raise exception 'First submission failed'; end if;
    r := public.portfolio_profile_like('like');
    if (r->>'total')::bigint <> baseline+1 or not (r @> '{"state":"mine","added":false}') then
      raise exception 'Repeat submission failed'; end if;
    r := public.portfolio_profile_like('status',gen_random_uuid());
    if r->>'state' is distinct from 'mine' then raise exception 'Missing state on a different browser'; end if;
    begin
      perform public.portfolio_profile_like('unlike',original_receipt);
      raise exception 'Unexpected undo';
    exception when sqlstate '22023' then null;
    end;
    perform set_config('request.headers','{"cf-connecting-ip":"::ffff:192.0.2.17"}',true);
    r := public.portfolio_profile_like('status');
    if r->>'state' is distinct from 'mine' then raise exception 'IP normalization failed'; end if;
    perform set_config('request.headers','{"cf-connecting-ip":"2001:db8::1234"}',true);
    r := public.portfolio_profile_like('status');
    if r->>'state' is distinct from 'open' then raise exception 'Second IP was not open'; end if;
    r := public.portfolio_profile_like('like');
    if (r->>'total')::bigint <> baseline+2 or not (r @> '{"state":"mine","added":true}') then
      raise exception 'Second IP failed'; end if;
    perform set_config('request.headers','{}',true);
    r := public.portfolio_profile_like('like');
    if (r->>'total')::bigint <> baseline+2 or not (r @> '{"state":"unknown","added":false}') then
      raise exception 'Missing IP handling failed'; end if;
    raise sqlstate 'ZX001' using message = 'Revert temporary test rows';
  exception when sqlstate 'ZX001' then null;
  end;
  if (select count(*) from portfolio_private.profile_likes) <> baseline then
    raise exception 'Unexpected change to aggregate';
  end if;
end;
$verify$;
