CREATE TABLE IF NOT EXISTS public.quality_test_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  started_at timestamptz NOT NULL,
  finished_at timestamptz NOT NULL,
  duration_ms integer NOT NULL CHECK (duration_ms >= 0),
  status text NOT NULL CHECK (status IN ('passed', 'failed', 'timed_out', 'interrupted')),
  total_tests integer NOT NULL CHECK (total_tests >= 0),
  passed_tests integer NOT NULL CHECK (passed_tests >= 0),
  failed_tests integer NOT NULL CHECK (failed_tests >= 0),
  pending_tests integer NOT NULL CHECK (pending_tests >= 0),
  coverage_percent numeric(5, 2),
  module_results jsonb NOT NULL DEFAULT '[]'::jsonb,
  regression_results jsonb NOT NULL DEFAULT '{}'::jsonb,
  regression_failures jsonb NOT NULL DEFAULT '[]'::jsonb,
  commit_sha text,
  branch_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS quality_test_runs_finished_at_idx
  ON public.quality_test_runs (finished_at DESC);
