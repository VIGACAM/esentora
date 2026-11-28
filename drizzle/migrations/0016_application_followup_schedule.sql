ALTER TABLE public.job_applications ADD COLUMN IF NOT EXISTS next_action_at date, ADD COLUMN IF NOT EXISTS next_action text NOT NULL DEFAULT '';
COMMENT ON COLUMN public.job_applications.next_action_at IS 'Member-scheduled next action; never an inferred employer appointment.';
COMMENT ON COLUMN public.job_applications.next_action IS 'Member-entered follow-up action.';