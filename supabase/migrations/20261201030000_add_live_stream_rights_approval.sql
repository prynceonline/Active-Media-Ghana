-- Add an explicit rights-clearance gate for public live-stream playback.
-- Existing rows default to false so no stream becomes publicly eligible automatically.
ALTER TABLE public.live_streams
  ADD COLUMN IF NOT EXISTS rights_confirmed boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.live_streams.rights_confirmed IS
  'Explicit editorial/legal clearance flag required before a live stream can be listed publicly.';
