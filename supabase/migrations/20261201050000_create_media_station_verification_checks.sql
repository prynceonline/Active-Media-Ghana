-- Durable broadcaster verification evidence. Append-only audit rows; no public access.
CREATE TABLE IF NOT EXISTS public.media_station_verification_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES public.media_station_candidates(id) ON DELETE RESTRICT,
  check_type text NOT NULL CHECK (check_type IN ('identity','official_page','direct_stream','mobile_playback','rights')),
  outcome text NOT NULL CHECK (outcome IN ('pass','fail','inconclusive','not_tested')),
  checked_url text,
  http_status integer CHECK (http_status IS NULL OR http_status BETWEEN 100 AND 599),
  checked_at timestamptz NOT NULL DEFAULT now(),
  checker_note text,
  evidence_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS media_station_verification_checks_candidate_time_idx
  ON public.media_station_verification_checks(candidate_id, checked_at DESC);
ALTER TABLE public.media_station_verification_checks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS media_station_verification_checks_staff_read ON public.media_station_verification_checks;
CREATE POLICY media_station_verification_checks_staff_read
  ON public.media_station_verification_checks FOR SELECT TO authenticated
  USING (private.media_has_role(ARRAY['admin','editor','producer']));
DROP POLICY IF EXISTS media_station_verification_checks_editors_insert ON public.media_station_verification_checks;
CREATE POLICY media_station_verification_checks_editors_insert
  ON public.media_station_verification_checks FOR INSERT TO authenticated
  WITH CHECK (private.media_has_role(ARRAY['admin','editor']));
COMMENT ON TABLE public.media_station_verification_checks IS
  'Append-only staff audit evidence for broadcaster identity, official page, stream playback, mobile playback and rights checks. Never grants public playback approval.';
