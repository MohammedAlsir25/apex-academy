-- Migration 0001 (DOWN): Rollback core Apex Academy schema objects safely
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop function if exists public.verify_certificate_by_code(text);

drop table if exists public.email_notifications_log cascade;
drop table if exists public.capstone_certificates cascade;
drop table if exists public.milestone_progress cascade;
drop table if exists public.enrollments cascade;
drop table if exists public.profiles cascade;
