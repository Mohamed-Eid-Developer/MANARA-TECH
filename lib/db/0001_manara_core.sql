-- Neon Auth owns its tables in the neon_auth schema; this migration covers Manara application tables.
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id text PRIMARY KEY,
  career_goal text NOT NULL DEFAULT '',
  interests jsonb NOT NULL DEFAULT '[]'::jsonb,
  skills jsonb NOT NULL DEFAULT '[]'::jsonb,
  xp integer NOT NULL DEFAULT 0,
  streak_current integer NOT NULL DEFAULT 0,
  streak_best integer NOT NULL DEFAULT 0,
  last_activity_date date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_profiles_interests_array_check CHECK (jsonb_typeof(interests) = 'array'),
  CONSTRAINT user_profiles_skills_array_check CHECK (jsonb_typeof(skills) = 'array'),
  CONSTRAINT user_profiles_xp_nonnegative_check CHECK (xp >= 0),
  CONSTRAINT user_profiles_streak_current_nonnegative_check CHECK (streak_current >= 0),
  CONSTRAINT user_profiles_streak_best_nonnegative_check CHECK (streak_best >= 0)
);

CREATE TABLE IF NOT EXISTS resource_bookmarks (
  user_id text NOT NULL,
  resource_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, resource_id)
);

CREATE TABLE IF NOT EXISTS resource_progress (
  user_id text NOT NULL,
  resource_id text NOT NULL,
  status text NOT NULL DEFAULT 'in_progress',
  percent_complete smallint NOT NULL DEFAULT 0,
  last_position text,
  started_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  PRIMARY KEY (user_id, resource_id),
  CONSTRAINT resource_progress_status_check CHECK (status IN ('in_progress', 'completed')),
  CONSTRAINT resource_progress_percent_check CHECK (percent_complete BETWEEN 0 AND 100)
);

CREATE TABLE IF NOT EXISTS portfolio_projects (
  user_id text NOT NULL,
  project_id text NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  technologies jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'planned',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, project_id),
  CONSTRAINT portfolio_projects_technologies_array_check CHECK (jsonb_typeof(technologies) = 'array'),
  CONSTRAINT portfolio_projects_status_check CHECK (status IN ('planned', 'in_progress', 'completed'))
);

CREATE TABLE IF NOT EXISTS career_assessment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  role text NOT NULL,
  level text NOT NULL,
  result jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS career_journeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  role text NOT NULL,
  selected_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz,
  source text NOT NULL DEFAULT 'discovery',
  CONSTRAINT career_journeys_source_check CHECK (source IN ('discovery', 'profile'))
);

CREATE TABLE IF NOT EXISTS mentor_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT mentor_messages_role_check CHECK (role IN ('user', 'assistant'))
);

CREATE TABLE IF NOT EXISTS mentor_usage (
  user_id text NOT NULL,
  usage_date date NOT NULL DEFAULT CURRENT_DATE,
  message_count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, usage_date),
  CONSTRAINT mentor_usage_message_count_check CHECK (message_count >= 0)
);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id text NOT NULL,
  achievement_key text NOT NULL,
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, achievement_key)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  user_id text PRIMARY KEY,
  plan text NOT NULL DEFAULT 'free',
  status text NOT NULL DEFAULT 'free',
  provider text,
  provider_reference text,
  current_period_end timestamptz,
  stripe_customer_id text,
  stripe_price_id text,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  livemode boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  event_id text PRIMARY KEY,
  received_at timestamptz NOT NULL DEFAULT now()
);
