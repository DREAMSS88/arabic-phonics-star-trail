CREATE TABLE public.weekly_summaries (period_end date PRIMARY KEY, period_start date NOT NULL, content text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'generating', totals jsonb NOT NULL DEFAULT '{}'::jsonb, generated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.weekly_summaries TO service_role;
ALTER TABLE public.weekly_summaries ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.weekly_learning_totals() RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
WITH bounds AS (SELECT date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - interval '6 days' AS start_at, date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + interval '1 day' AS end_at), periods AS (SELECT 'current' AS label, start_at, end_at FROM bounds UNION ALL SELECT 'previous', start_at - interval '7 days', start_at FROM bounds)
SELECT jsonb_build_object('total_students', (SELECT count(*) FROM public.students), 'active_students', (SELECT count(DISTINCT v.student_id) FROM public.visits v, bounds b WHERE v.created_at >= b.start_at AND v.created_at < b.end_at), 'periods', (SELECT jsonb_object_agg(label, jsonb_build_object('stars', (SELECT count(*) FROM public.star_events e WHERE e.created_at >= p.start_at AND e.created_at < p.end_at), 'visits', (SELECT count(*) FROM public.visits v WHERE v.created_at >= p.start_at AND v.created_at < p.end_at), 'answers', (SELECT count(*) FROM public.answer_events a WHERE a.created_at >= p.start_at AND a.created_at < p.end_at), 'correct', (SELECT count(*) FROM public.answer_events a WHERE a.correct AND a.created_at >= p.start_at AND a.created_at < p.end_at))) FROM periods p));
$$;
REVOKE ALL ON FUNCTION public.weekly_learning_totals() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.weekly_learning_totals() TO service_role;
CREATE OR REPLACE FUNCTION public.reserve_weekly_summary(end_date date, start_date date, snapshot jsonb, regenerate boolean DEFAULT false) RETURNS boolean LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE affected integer;
BEGIN
 INSERT INTO public.weekly_summaries(period_end, period_start, totals, status) VALUES (end_date, start_date, snapshot, 'generating')
 ON CONFLICT (period_end) DO UPDATE SET totals = excluded.totals, status = 'generating', generated_at = now()
 WHERE regenerate AND public.weekly_summaries.status <> 'generating';
 GET DIAGNOSTICS affected = ROW_COUNT;
 RETURN affected = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.reserve_weekly_summary(date,date,jsonb,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_weekly_summary(date,date,jsonb,boolean) TO service_role;