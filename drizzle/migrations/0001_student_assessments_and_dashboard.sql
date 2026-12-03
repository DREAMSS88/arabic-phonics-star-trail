CREATE TABLE public.answer_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), student_id uuid NOT NULL REFERENCES public.students(id) ON DELETE CASCADE, stage integer NOT NULL CHECK (stage BETWEEN 1 AND 12), correct boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.answer_events TO service_role;
ALTER TABLE public.answer_events ENABLE ROW LEVEL SECURITY;
CREATE INDEX answer_events_student_time_idx ON public.answer_events (student_id, created_at);
CREATE TABLE public.teacher_login_attempts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ip_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.teacher_login_attempts TO service_role;
ALTER TABLE public.teacher_login_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX teacher_login_attempts_ip_time_idx ON public.teacher_login_attempts(ip_hash, created_at);
CREATE OR REPLACE FUNCTION public.student_progress_summary() RETURNS jsonb LANGUAGE sql STABLE SET search_path = '' AS $$
SELECT COALESCE(jsonb_agg(summary ORDER BY summary->>'name'), '[]'::jsonb) FROM (
 SELECT jsonb_build_object(
 'id', s.id, 'name', s.name,
 'stars', (SELECT count(*) FROM public.star_events e WHERE e.student_id=s.id),
 'visits', (SELECT count(*) FROM public.visits v WHERE v.student_id=s.id),
 'lastVisit', (SELECT max(v.created_at) FROM public.visits v WHERE v.student_id=s.id),
 'byStage', COALESCE((SELECT jsonb_object_agg(stage, n) FROM (SELECT stage, count(*) AS n FROM public.star_events e WHERE e.student_id=s.id GROUP BY stage) x), '{}'::jsonb),
 'answers', (SELECT count(*) FROM public.answer_events a WHERE a.student_id=s.id),
 'correct', (SELECT count(*) FROM public.answer_events a WHERE a.student_id=s.id AND a.correct),
 'baseline', (SELECT round(avg(correct::int)*100) FROM (SELECT correct FROM public.answer_events a WHERE a.student_id=s.id ORDER BY created_at, id LIMIT 10) x),
 'recent', (SELECT round(avg(correct::int)*100) FROM (SELECT correct FROM public.answer_events a WHERE a.student_id=s.id ORDER BY created_at DESC, id DESC LIMIT 10) x),
 'daily', (SELECT jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'), 'stars', (SELECT count(*) FROM public.star_events e WHERE e.student_id=s.id AND e.created_at >= d AND e.created_at < d + interval '1 day'), 'visits', (SELECT count(*) FROM public.visits v WHERE v.student_id=s.id AND v.created_at >= d AND v.created_at < d + interval '1 day')) ORDER BY d) FROM generate_series(date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - interval '13 days', date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC', interval '1 day') d)
 ) AS summary FROM public.students s
) x;
$$;
REVOKE ALL ON FUNCTION public.student_progress_summary() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.student_progress_summary() TO service_role;