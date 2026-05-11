/**
 * Database types matching the Supabase schema in `supabase/migrations/`.
 * Hand-authored to match the flat shape `@supabase/supabase-js` v2 emits.
 * Regenerate with `supabase gen types typescript --local` once linked.
 */

export type UserRole = 'seeker' | 'employer' | 'admin';
export type JobCategory = 'digital' | 'service' | 'blue_collar' | 'white_collar';
export type JobType = 'full_time' | 'part_time' | 'contract' | 'gig';
export type SalaryPeriod = 'hour' | 'day' | 'week' | 'month' | 'project';
export type JobStatus = 'draft' | 'pending_review' | 'open' | 'closed' | 'filled';
export type ApplicationStatus =
  | 'pending'
  | 'reviewed'
  | 'shortlisted'
  | 'hired'
  | 'rejected';
export type TransactionType = 'proof_of_payment' | 'hiring_confirmation';
export type ReportStatus = 'open' | 'reviewing' | 'resolved' | 'dismissed';
export type NotificationChannel = 'in_app' | 'email' | 'sms';

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: '12.2.3 (519615d)';
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          full_name: string;
          email: string;
          phone: string | null;
          avatar_url: string | null;
          barangay: string | null;
          bio: string | null;
          is_verified: boolean;
          is_suspended: boolean;
          email_notifications: boolean;
          sms_notifications: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: UserRole;
          full_name: string;
          email: string;
          phone?: string | null;
          avatar_url?: string | null;
          barangay?: string | null;
          bio?: string | null;
          is_verified?: boolean;
          is_suspended?: boolean;
          email_notifications?: boolean;
          sms_notifications?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          full_name?: string;
          email?: string;
          phone?: string | null;
          avatar_url?: string | null;
          barangay?: string | null;
          bio?: string | null;
          is_verified?: boolean;
          is_suspended?: boolean;
          email_notifications?: boolean;
          sms_notifications?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      seeker_profiles: {
        Row: {
          id: string;
          headline: string | null;
          skills: string[];
          experience: string | null;
          education: string | null;
          resume_url: string | null;
          portfolio_url: string | null;
          preferred_categories: JobCategory[];
          preferred_job_types: JobType[];
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          headline?: string | null;
          skills?: string[];
          experience?: string | null;
          education?: string | null;
          resume_url?: string | null;
          portfolio_url?: string | null;
          preferred_categories?: JobCategory[];
          preferred_job_types?: JobType[];
          onboarded?: boolean;
        };
        Update: {
          headline?: string | null;
          skills?: string[];
          experience?: string | null;
          education?: string | null;
          resume_url?: string | null;
          portfolio_url?: string | null;
          preferred_categories?: JobCategory[];
          preferred_job_types?: JobType[];
          onboarded?: boolean;
        };
        Relationships: [];
      };
      employer_profiles: {
        Row: {
          id: string;
          company_name: string;
          company_description: string | null;
          company_logo_url: string | null;
          business_permit_url: string | null;
          website: string | null;
          industry: string | null;
          onboarded: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          company_name: string;
          company_description?: string | null;
          company_logo_url?: string | null;
          business_permit_url?: string | null;
          website?: string | null;
          industry?: string | null;
          onboarded?: boolean;
        };
        Update: {
          company_name?: string;
          company_description?: string | null;
          company_logo_url?: string | null;
          business_permit_url?: string | null;
          website?: string | null;
          industry?: string | null;
          onboarded?: boolean;
        };
        Relationships: [];
      };
      jobs: {
        Row: {
          id: string;
          employer_id: string;
          title: string;
          description: string;
          requirements: string | null;
          category: JobCategory;
          subcategory: string | null;
          job_type: JobType;
          location: string;
          barangay: string | null;
          is_remote: boolean;
          salary_min: number | null;
          salary_max: number | null;
          salary_period: SalaryPeriod | null;
          status: JobStatus;
          is_featured: boolean;
          is_urgent: boolean;
          views: number;
          created_at: string;
          updated_at: string;
          closed_at: string | null;
        };
        Insert: {
          id?: string;
          employer_id: string;
          title: string;
          description: string;
          requirements?: string | null;
          category: JobCategory;
          subcategory?: string | null;
          job_type: JobType;
          location?: string;
          barangay?: string | null;
          is_remote?: boolean;
          salary_min?: number | null;
          salary_max?: number | null;
          salary_period?: SalaryPeriod | null;
          status?: JobStatus;
          is_featured?: boolean;
          is_urgent?: boolean;
        };
        Update: {
          title?: string;
          description?: string;
          requirements?: string | null;
          category?: JobCategory;
          subcategory?: string | null;
          job_type?: JobType;
          location?: string;
          barangay?: string | null;
          is_remote?: boolean;
          salary_min?: number | null;
          salary_max?: number | null;
          salary_period?: SalaryPeriod | null;
          status?: JobStatus;
          is_featured?: boolean;
          is_urgent?: boolean;
          closed_at?: string | null;
        };
        Relationships: [];
      };
      applications: {
        Row: {
          id: string;
          job_id: string;
          seeker_id: string;
          employer_id: string;
          cover_letter: string | null;
          resume_url: string | null;
          status: ApplicationStatus;
          status_note: string | null;
          applied_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          seeker_id: string;
          employer_id: string;
          cover_letter?: string | null;
          resume_url?: string | null;
          status?: ApplicationStatus;
          status_note?: string | null;
        };
        Update: {
          status?: ApplicationStatus;
          status_note?: string | null;
          cover_letter?: string | null;
          resume_url?: string | null;
        };
        Relationships: [];
      };
      application_events: {
        Row: {
          id: string;
          application_id: string;
          actor_id: string | null;
          from_status: ApplicationStatus | null;
          to_status: ApplicationStatus;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          application_id: string;
          actor_id?: string | null;
          from_status?: ApplicationStatus | null;
          to_status: ApplicationStatus;
          note?: string | null;
        };
        Update: {
          note?: string | null;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          reviewer_id: string;
          reviewee_id: string;
          job_id: string | null;
          rating: number;
          comment: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          reviewer_id: string;
          reviewee_id: string;
          job_id?: string | null;
          rating: number;
          comment?: string | null;
        };
        Update: {
          rating?: number;
          comment?: string | null;
        };
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          job_id: string;
          application_id: string | null;
          employer_id: string;
          seeker_id: string;
          type: TransactionType;
          amount: number | null;
          proof_url: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          job_id: string;
          application_id?: string | null;
          employer_id: string;
          seeker_id: string;
          type: TransactionType;
          amount?: number | null;
          proof_url?: string | null;
          notes?: string | null;
        };
        Update: {
          amount?: number | null;
          proof_url?: string | null;
          notes?: string | null;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          link: string | null;
          is_read: boolean;
          channels: NotificationChannel[];
          metadata: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          link?: string | null;
          is_read?: boolean;
          channels?: NotificationChannel[];
          metadata?: Json | null;
        };
        Update: {
          is_read?: boolean;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          reporter_id: string;
          subject_type: string;
          subject_id: string;
          reason: string;
          details: string | null;
          status: ReportStatus;
          admin_notes: string | null;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          reporter_id: string;
          subject_type: string;
          subject_id: string;
          reason: string;
          details?: string | null;
          status?: ReportStatus;
          admin_notes?: string | null;
        };
        Update: {
          status?: ReportStatus;
          admin_notes?: string | null;
          resolved_at?: string | null;
        };
        Relationships: [];
      };
      system_settings: {
        Row: {
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: { key: string; value: Json };
        Update: { value?: Json };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      increment_job_views: {
        Args: { p_job_id: string };
        Returns: void;
      };
      is_admin: {
        Args: { uid?: string };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Convenience aliases for rows
export type Profile = Database['public']['Tables']['profiles']['Row'];
export type SeekerProfile = Database['public']['Tables']['seeker_profiles']['Row'];
export type EmployerProfile = Database['public']['Tables']['employer_profiles']['Row'];
export type Job = Database['public']['Tables']['jobs']['Row'];
export type Application = Database['public']['Tables']['applications']['Row'];
export type ApplicationEvent = Database['public']['Tables']['application_events']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type Transaction = Database['public']['Tables']['transactions']['Row'];
export type Notification = Database['public']['Tables']['notifications']['Row'];
export type Report = Database['public']['Tables']['reports']['Row'];

// Keep the old aliases that tests imported under different names
export type ProfileRow = Profile;
export type SeekerProfileRow = SeekerProfile;
export type EmployerProfileRow = EmployerProfile;
export type JobRow = Job;
export type ApplicationRow = Application;
export type ApplicationEventRow = ApplicationEvent;
export type ReviewRow = Review;
export type TransactionRow = Transaction;
export type NotificationRow = Notification;
export type ReportRow = Report;
