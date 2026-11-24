-- Add integrity checks to existing Manara tables; safe to rerun on an initialized database.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_profiles_interests_array_check' AND conrelid = 'public.user_profiles'::regclass) THEN
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_interests_array_check CHECK (jsonb_typeof(interests) = 'array');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_profiles_skills_array_check' AND conrelid = 'public.user_profiles'::regclass) THEN
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_skills_array_check CHECK (jsonb_typeof(skills) = 'array');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_profiles_xp_nonnegative_check' AND conrelid = 'public.user_profiles'::regclass) THEN
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_xp_nonnegative_check CHECK (xp >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_profiles_streak_current_nonnegative_check' AND conrelid = 'public.user_profiles'::regclass) THEN
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_streak_current_nonnegative_check CHECK (streak_current >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_profiles_streak_best_nonnegative_check' AND conrelid = 'public.user_profiles'::regclass) THEN
    ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_streak_best_nonnegative_check CHECK (streak_best >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'resource_progress_status_check' AND conrelid = 'public.resource_progress'::regclass) THEN
    ALTER TABLE public.resource_progress ADD CONSTRAINT resource_progress_status_check CHECK (status IN ('in_progress', 'completed'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'resource_progress_percent_check' AND conrelid = 'public.resource_progress'::regclass) THEN
    ALTER TABLE public.resource_progress ADD CONSTRAINT resource_progress_percent_check CHECK (percent_complete BETWEEN 0 AND 100);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'portfolio_projects_status_check' AND conrelid = 'public.portfolio_projects'::regclass) THEN
    ALTER TABLE public.portfolio_projects ADD CONSTRAINT portfolio_projects_status_check CHECK (status IN ('planned', 'in_progress', 'completed'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'portfolio_projects_technologies_array_check' AND conrelid = 'public.portfolio_projects'::regclass) THEN
    ALTER TABLE public.portfolio_projects ADD CONSTRAINT portfolio_projects_technologies_array_check CHECK (jsonb_typeof(technologies) = 'array');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'career_journeys_source_check' AND conrelid = 'public.career_journeys'::regclass) THEN
    ALTER TABLE public.career_journeys ADD CONSTRAINT career_journeys_source_check CHECK (source IN ('discovery', 'profile'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mentor_messages_role_check' AND conrelid = 'public.mentor_messages'::regclass) THEN
    ALTER TABLE public.mentor_messages ADD CONSTRAINT mentor_messages_role_check CHECK (role IN ('user', 'assistant'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mentor_usage_message_count_check' AND conrelid = 'public.mentor_usage'::regclass) THEN
    ALTER TABLE public.mentor_usage ADD CONSTRAINT mentor_usage_message_count_check CHECK (message_count >= 0);
  END IF;
END $$;
