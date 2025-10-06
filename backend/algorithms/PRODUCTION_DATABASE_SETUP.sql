-- PRODUCTION-GRADE AI RECRUITMENT PLATFORM DATABASE
-- Advanced security with proper RLS policies and service role authentication
-- Run this in Supabase SQL Editor

-- =====================================================
-- 1. CORE TABLES CREATION
-- =====================================================

-- Users table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    user_type TEXT CHECK (user_type IN ('recruiter', 'candidate')) DEFAULT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Job profiles table
CREATE TABLE IF NOT EXISTS public.job_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recruiter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    company_name TEXT NOT NULL,
    job_title TEXT NOT NULL,
    location TEXT,
    remote_ok BOOLEAN DEFAULT FALSE,
    sponsorship_offered BOOLEAN DEFAULT FALSE,
    relocation_offered BOOLEAN DEFAULT FALSE,
    job_description TEXT NOT NULL,
    must_have_skills JSONB DEFAULT '[]'::jsonb,
    nice_to_have_skills JSONB DEFAULT '[]'::jsonb,
    experience_min_years INTEGER DEFAULT 0,
    experience_max_years INTEGER,
    education_requirements JSONB DEFAULT '[]'::jsonb,
    scoring_weights JSONB DEFAULT '{}'::jsonb,
    ats_threshold INTEGER DEFAULT 70 CHECK (ats_threshold BETWEEN 0 AND 100),
    ai_interview_threshold INTEGER DEFAULT 70 CHECK (ai_interview_threshold BETWEEN 0 AND 100),
    max_ai_interviews INTEGER DEFAULT 50,
    max_candidates_visible INTEGER DEFAULT 100,
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'closed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Candidate profiles table with comprehensive Resume Worded fields
CREATE TABLE IF NOT EXISTS public.candidate_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    country TEXT,
    city TEXT,
    willing_to_relocate BOOLEAN DEFAULT FALSE,
    sponsorship_required BOOLEAN DEFAULT FALSE,
    experience_years INTEGER DEFAULT 0,
    skills JSONB DEFAULT '[]'::jsonb,
    education JSONB DEFAULT '[]'::jsonb,
    work_history JSONB DEFAULT '[]'::jsonb,
    projects JSONB DEFAULT '[]'::jsonb,
    certifications JSONB DEFAULT '[]'::jsonb,
    languages JSONB DEFAULT '[]'::jsonb,
    publications JSONB DEFAULT '[]'::jsonb,
    volunteer_experience JSONB DEFAULT '[]'::jsonb,
    resume_text TEXT,
    resume_url TEXT,
    resume_analysis JSONB DEFAULT '{}'::jsonb,
    profession_analysis JSONB DEFAULT '{}'::jsonb,
    portfolio_links JSONB DEFAULT '[]'::jsonb,
    awards JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Screening results table
CREATE TABLE IF NOT EXISTS public.screening_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES public.job_profiles(id) ON DELETE CASCADE,
    ats_score INTEGER CHECK (ats_score BETWEEN 0 AND 100),
    exception_boost INTEGER DEFAULT 0,
    priority_score INTEGER DEFAULT 0,
    final_score INTEGER CHECK (final_score BETWEEN 0 AND 100),
    match_reasons JSONB DEFAULT '[]'::jsonb,
    improvement_suggestions JSONB DEFAULT '[]'::jsonb,
    missing_critical_skills JSONB DEFAULT '[]'::jsonb,
    matched_skills JSONB DEFAULT '[]'::jsonb,
    strengths JSONB DEFAULT '[]'::jsonb,
    weaknesses JSONB DEFAULT '[]'::jsonb,
    detailed_breakdown JSONB DEFAULT '{}'::jsonb,
    stage TEXT DEFAULT 'filtered_out' CHECK (stage IN ('filtered_out', 'eligible', 'interviewed', 'passed', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(candidate_id, job_id)
);

-- Mock interviews table
CREATE TABLE IF NOT EXISTS public.mock_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    job_role TEXT NOT NULL,
    score INTEGER CHECK (score BETWEEN 0 AND 100),
    feedback TEXT,
    areas_to_improve JSONB DEFAULT '[]'::jsonb,
    strengths JSONB DEFAULT '[]'::jsonb,
    duration_minutes INTEGER,
    questions_asked JSONB DEFAULT '[]'::jsonb,
    answers_given JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI interviews table
CREATE TABLE IF NOT EXISTS public.ai_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID NOT NULL REFERENCES public.candidate_profiles(id) ON DELETE CASCADE,
    job_id UUID NOT NULL REFERENCES public.job_profiles(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    score INTEGER CHECK (score BETWEEN 0 AND 100),
    transcript TEXT,
    rubric_scores JSONB DEFAULT '{}'::jsonb,
    feedback TEXT,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'no_show')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- 2. INDEXES FOR PERFORMANCE
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_user_type ON public.users(user_type);
CREATE INDEX IF NOT EXISTS idx_job_profiles_recruiter_id ON public.job_profiles(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_job_profiles_status ON public.job_profiles(status);
CREATE INDEX IF NOT EXISTS idx_candidate_profiles_user_id ON public.candidate_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_screening_results_candidate_id ON public.screening_results(candidate_id);
CREATE INDEX IF NOT EXISTS idx_screening_results_job_id ON public.screening_results(job_id);
CREATE INDEX IF NOT EXISTS idx_screening_results_ats_score ON public.screening_results(ats_score);
CREATE INDEX IF NOT EXISTS idx_mock_interviews_candidate_id ON public.mock_interviews(candidate_id);
CREATE INDEX IF NOT EXISTS idx_ai_interviews_candidate_id ON public.ai_interviews(candidate_id);
CREATE INDEX IF NOT EXISTS idx_ai_interviews_job_id ON public.ai_interviews(job_id);

-- =====================================================
-- 3. UPDATED_AT TRIGGERS
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
DROP TRIGGER IF EXISTS update_job_profiles_updated_at ON public.job_profiles;
DROP TRIGGER IF EXISTS update_candidate_profiles_updated_at ON public.candidate_profiles;
DROP TRIGGER IF EXISTS update_screening_results_updated_at ON public.screening_results;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_job_profiles_updated_at BEFORE UPDATE ON public.job_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_candidate_profiles_updated_at BEFORE UPDATE ON public.candidate_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_screening_results_updated_at BEFORE UPDATE ON public.screening_results FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 4. USER CREATION TRIGGER
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, user_type)
    VALUES (NEW.id, NEW.email, NULL)
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 5. ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.screening_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_interviews ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "users_select_own" ON public.users;
DROP POLICY IF EXISTS "users_insert_own" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "recruiters_manage_own_jobs" ON public.job_profiles;
DROP POLICY IF EXISTS "candidates_view_active_jobs" ON public.job_profiles;
DROP POLICY IF EXISTS "candidates_manage_own_profile" ON public.candidate_profiles;
DROP POLICY IF EXISTS "candidates_view_own_screening" ON public.screening_results;
DROP POLICY IF EXISTS "recruiters_view_job_screening" ON public.screening_results;
DROP POLICY IF EXISTS "system_insert_screening" ON public.screening_results;
DROP POLICY IF EXISTS "candidates_manage_own_mock_interviews" ON public.mock_interviews;
DROP POLICY IF EXISTS "candidates_view_own_ai_interviews" ON public.ai_interviews;
DROP POLICY IF EXISTS "recruiters_manage_job_ai_interviews" ON public.ai_interviews;
DROP POLICY IF EXISTS "service_role_full_access_users" ON public.users;
DROP POLICY IF EXISTS "service_role_full_access_candidate_profiles" ON public.candidate_profiles;
DROP POLICY IF EXISTS "service_role_full_access_job_profiles" ON public.job_profiles;
DROP POLICY IF EXISTS "service_role_full_access_screening_results" ON public.screening_results;
DROP POLICY IF EXISTS "service_role_full_access_mock_interviews" ON public.mock_interviews;
DROP POLICY IF EXISTS "service_role_full_access_ai_interviews" ON public.ai_interviews;

-- Users table policies
CREATE POLICY "users_select_own" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "users_insert_own" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "users_update_own" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Job profiles policies
CREATE POLICY "recruiters_manage_own_jobs" ON public.job_profiles
    FOR ALL USING (
        auth.uid() = recruiter_id AND 
        EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND user_type = 'recruiter')
    );

CREATE POLICY "candidates_view_active_jobs" ON public.job_profiles
    FOR SELECT USING (
        status = 'active' AND 
        EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND user_type = 'candidate')
    );

-- Candidate profiles policies
CREATE POLICY "candidates_manage_own_profile" ON public.candidate_profiles
    FOR ALL USING (auth.uid() = user_id);

-- Screening results policies
CREATE POLICY "candidates_view_own_screening" ON public.screening_results
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.candidate_profiles cp 
            WHERE cp.id = candidate_id AND cp.user_id = auth.uid()
        )
    );

CREATE POLICY "recruiters_view_job_screening" ON public.screening_results
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.job_profiles jp 
            WHERE jp.id = job_id AND jp.recruiter_id = auth.uid()
        )
    );

CREATE POLICY "system_insert_screening" ON public.screening_results
    FOR INSERT WITH CHECK (true);

-- Mock interviews policies
CREATE POLICY "candidates_manage_own_mock_interviews" ON public.mock_interviews
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.candidate_profiles cp 
            WHERE cp.id = candidate_id AND cp.user_id = auth.uid()
        )
    );

-- AI interviews policies
CREATE POLICY "candidates_view_own_ai_interviews" ON public.ai_interviews
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.candidate_profiles cp 
            WHERE cp.id = candidate_id AND cp.user_id = auth.uid()
        )
    );

CREATE POLICY "recruiters_manage_job_ai_interviews" ON public.ai_interviews
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.job_profiles jp 
            WHERE jp.id = job_id AND jp.recruiter_id = auth.uid()
        )
    );

-- =====================================================
-- 6. SERVICE ROLE POLICIES (FOR BACKEND OPERATIONS)
-- =====================================================

-- Allow service role to perform operations needed by backend
CREATE POLICY "service_role_full_access_users" ON public.users
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access_candidate_profiles" ON public.candidate_profiles
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access_job_profiles" ON public.job_profiles
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access_screening_results" ON public.screening_results
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access_mock_interviews" ON public.mock_interviews
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "service_role_full_access_ai_interviews" ON public.ai_interviews
    FOR ALL USING (auth.role() = 'service_role');

-- =====================================================
-- 7. GRANT PERMISSIONS
-- =====================================================

-- Grant permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.candidate_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_profiles TO authenticated;
GRANT SELECT, INSERT ON public.screening_results TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mock_interviews TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_interviews TO authenticated;

-- Grant permissions to service role (for backend operations)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- =====================================================
-- 8. SECURITY FUNCTIONS & EMAIL CONSISTENCY
-- =====================================================

-- Function to check if user is recruiter
CREATE OR REPLACE FUNCTION public.is_recruiter(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = user_id AND user_type = 'recruiter'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is candidate
CREATE OR REPLACE FUNCTION public.is_candidate(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = user_id AND user_type = 'candidate'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get candidate profile ID by user ID
CREATE OR REPLACE FUNCTION public.get_candidate_profile_id(user_id UUID)
RETURNS UUID AS $$
DECLARE
    profile_id UUID;
BEGIN
    SELECT id INTO profile_id 
    FROM public.candidate_profiles 
    WHERE user_id = get_candidate_profile_id.user_id;
    RETURN profile_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Email consistency trigger for candidate_profiles
CREATE OR REPLACE FUNCTION public.sync_candidate_email()
RETURNS TRIGGER AS $$
BEGIN
    -- Update users table email when candidate profile email changes
    IF NEW.email IS NOT NULL AND NEW.email != OLD.email THEN
        UPDATE public.users 
        SET email = NEW.email, updated_at = NOW()
        WHERE id = NEW.user_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS sync_candidate_email_trigger ON public.candidate_profiles;
CREATE TRIGGER sync_candidate_email_trigger
    AFTER UPDATE ON public.candidate_profiles
    FOR EACH ROW EXECUTE FUNCTION public.sync_candidate_email();

-- =====================================================
-- 9. SAMPLE DATA CREATION FUNCTION (OPTIONAL)
-- =====================================================

-- Function to create sample job after a recruiter signs up
CREATE OR REPLACE FUNCTION public.create_sample_job(recruiter_user_id UUID)
RETURNS UUID AS $$
DECLARE
    job_id UUID;
BEGIN
    INSERT INTO public.job_profiles (
        recruiter_id,
        company_name,
        job_title,
        location,
        remote_ok,
        sponsorship_offered,
        job_description,
        must_have_skills,
        nice_to_have_skills,
        experience_min_years,
        experience_max_years,
        ats_threshold,
        status
    ) VALUES (
        recruiter_user_id,
        'TechCorp Inc.',
        'Senior Software Engineer',
        'San Francisco, CA',
        true,
        true,
        'We are looking for a Senior Software Engineer to join our team. You will be responsible for designing, developing, and maintaining high-quality software solutions. The ideal candidate should have strong experience in full-stack development, cloud technologies, and agile methodologies.',
        '["JavaScript", "React", "Node.js", "Python", "AWS", "Docker"]'::jsonb,
        '["TypeScript", "GraphQL", "Kubernetes", "CI/CD", "Microservices"]'::jsonb,
        5,
        10,
        75,
        'active'
    ) RETURNING id INTO job_id;
    
    RETURN job_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- SETUP COMPLETE
-- =====================================================

-- =====================================================
-- 10. DATA CONSISTENCY FIXES
-- =====================================================

-- Fix any existing email inconsistencies
UPDATE public.users 
SET email = cp.email, updated_at = NOW()
FROM public.candidate_profiles cp 
WHERE users.id = cp.user_id 
  AND cp.email IS NOT NULL 
  AND users.email != cp.email;

-- Verify setup
SELECT 'Database setup completed successfully!' as status;
SELECT 'Tables created: ' || count(*) as table_count 
FROM information_schema.tables 
WHERE table_schema = 'public' AND table_name IN (
    'users', 'job_profiles', 'candidate_profiles', 
    'screening_results', 'mock_interviews', 'ai_interviews'
);

SELECT 'Email consistency fixes applied!' as email_status;

-- Note: To create sample data, first sign up a recruiter, then call:
-- SELECT public.create_sample_job('your-recruiter-user-id-here');