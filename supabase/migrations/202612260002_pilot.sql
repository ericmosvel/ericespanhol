-- R7. Private aggregate views, not part of the REST API. The target-level
-- comparison uses only sessions with a result in the corresponding band.
create view assessment.item_review as
with answers as (
  select a->>'id' as item, a->>'answer' as choice,
    (a->>'correct')::boolean as correct,
    (s.state->'scores'->>left(a->>'id',2))::integer as score,
    left(a->>'id',2) = case s.state #>> '{level,code}'
      when 'L0' then 'A1' when 'L1B' then 'A1' when 'A1' then 'A1'
      when 'A1_A2' then 'A2' when 'A2' then 'A2' when 'A2_B1' then 'B1'
      when 'B1' then 'B1' when 'B1_B2' then 'B2' when 'B2P' then 'B2' end as target
  from assessment.sessions s cross join lateral jsonb_array_elements(s.state->'answers') a
), rates as (
  select item, count(*) as n, avg(correct::int) as hit_rate,
    avg((choice='none')::int) as none_rate, corr(correct::int,score) as block_correlation,
    count(*) filter (where target and correct) as target_hits
  from answers group by item
), options as (
  select item, option, count(*) filter (where choice=option) as votes,
    count(*) filter (where target and choice=option) as target_votes
  from answers cross join unnest(array['a','b','c']) option
  group by item,option having not bool_or(choice=option and correct)
)
select rates.*, hit_rate < .20 or hit_rate > .95 as review_difficulty,
  none_rate > .30 as review_none, block_correlation < .20 as review_correlation,
  array_agg(option) filter (where votes < .05*n) as rare_options,
  array_agg(option) filter (where target_votes > target_hits) as dominant_distractors
from rates join options using(item)
group by item,n,hit_rate,none_rate,block_correlation,target_hits;

create view assessment.screen_review as
with screens as (
  select coalesce(e #>> '{data,screen_id}',e #>> '{data,last_screen_id}') as screen,
    e->>'name' as event
  from assessment.sessions s cross join lateral jsonb_array_elements(s.state->'events') e
  where e->>'name' in ('screen_viewed','test_abandoned')
)
select screen, count(*) filter (where event='screen_viewed') as visits,
  count(*) filter (where event='test_abandoned') as abandoned,
  count(*) filter (where event='test_abandoned') > .10*count(*) filter (where event='screen_viewed') as review
from screens group by screen;

create view assessment.duration_review as
select median_s, median_s > 720 as review from (
  select percentile_cont(.5) within group (order by (state->>'duration_s')::integer) as median_s
  from assessment.sessions where state ? 'duration_s'
) times;
