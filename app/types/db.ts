/**
 * Supabase Database types
 * 
 * These are hand-authored until we run `supabase gen types typescript`.
 * Once the Supabase project is created, replace this file with the generated output:
 *   npx supabase gen types typescript --project-id YOUR_PROJECT_ID > app/types/db.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type InstructorTheme = "cream" | "bone" | "paper" | "smoke" | "noir";
export type InstructorPlan = "free" | "pro";
export type ClassStatus = "draft" | "published" | "cancelled";
export type ClassLevel = "all" | "beginner" | "intermediate" | "advanced" | "open";
export type BookingStatus = "booked" | "cancelled" | "no_show" | "attended" | "walkin";
export type PaymentStatus =
  | "paid_card"
  | "paid_cash"
  | "paid_zelle"
  | "paid_venmo"
  | "comp"
  | "unpaid"
  | "pack";
export type PaymentMethod = "stripe" | "cash" | "zelle" | "venmo" | "comp";
export type PaymentRecordStatus = "pending" | "succeeded" | "refunded" | "failed";
export type PackKind = "pack" | "unlimited_month" | "workshop";
export type PromoKind = "percent" | "amount";
export type PromoAppliesTo = "all" | "class" | "tagged";
export type RefundPolicy = "refund" | "credit" | "none";

export interface Database {
  public: {
    Tables: {
      instructors: {
        Row: {
          id: string;
          handle: string;
          display_name: string;
          bio: string | null;
          avatar_url: string | null;
          banner_url: string | null;
          theme: InstructorTheme;
          social: {
            instagram?: string;
            tiktok?: string;
            whatsapp?: string;
            email?: string;
            website?: string;
          } | null;
          timezone: string;
          default_currency: string;
          stripe_account_id: string | null;
          stripe_charges_enabled: boolean;
          cancellation_policy_hours: number;
          refund_policy: RefundPolicy;
          plan: InstructorPlan;
          plan_period_end: string | null;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["instructors"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["instructors"]["Insert"]>;
      };

      classes: {
        Row: {
          id: string;
          instructor_id: string;
          title: string;
          slug: string;
          description: string | null;
          level: ClassLevel;
          location_name: string | null;
          location_address: string | null;
          location_url: string | null;
          starts_at: string;
          ends_at: string | null;
          timezone: string;
          capacity: number;
          cover_image_url: string | null;
          tags: string[];
          recurrence_group_id: string | null;
          status: ClassStatus;
          waitlist_enabled: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["classes"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["classes"]["Insert"]>;
      };

      ticket_types: {
        Row: {
          id: string;
          class_id: string;
          name: string;
          price_cents: number;
          capacity_per_purchase: number;
          sort_order: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["ticket_types"]["Row"], "created_at"> & {
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["ticket_types"]["Insert"]>;
      };

      packs: {
        Row: {
          id: string;
          instructor_id: string;
          name: string;
          kind: PackKind;
          credits: number | null;
          price_cents: number;
          applies_to: "all" | "tagged";
          applicable_tags: string[];
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["packs"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["packs"]["Insert"]>;
      };

      students: {
        Row: {
          id: string;
          email: string;
          name: string;
          phone: string | null;
          auth_user_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["students"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["students"]["Insert"]>;
      };

      student_credits: {
        Row: {
          id: string;
          student_id: string;
          instructor_id: string;
          pack_id: string;
          credits_remaining: number | null;
          unlimited_until: string | null;
          purchased_at: string;
          source_payment_id: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["student_credits"]["Row"], "purchased_at"> & {
          purchased_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["student_credits"]["Insert"]>;
      };

      bookings: {
        Row: {
          id: string;
          class_id: string;
          ticket_type_id: string;
          student_id: string;
          guest_of_booking_id: string | null;
          status: BookingStatus;
          checked_in_at: string | null;
          amount_cents: number;
          currency: string;
          payment_status: PaymentStatus;
          payment_id: string | null;
          promo_code_id: string | null;
          created_at: string;
          cancelled_at: string | null;
          cancellation_reason: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["bookings"]["Row"], "created_at"> & {
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
      };

      payments: {
        Row: {
          id: string;
          instructor_id: string;
          student_id: string;
          class_id: string | null;
          amount_cents: number;
          currency: string;
          method: PaymentMethod;
          stripe_payment_intent_id: string | null;
          stripe_charge_id: string | null;
          application_fee_cents: number;
          status: PaymentRecordStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["payments"]["Row"], "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["payments"]["Insert"]>;
      };

      promo_codes: {
        Row: {
          id: string;
          instructor_id: string;
          code: string;
          kind: PromoKind;
          value: number;
          applies_to: PromoAppliesTo;
          class_id: string | null;
          tags: string[];
          max_uses: number | null;
          uses: number;
          starts_at: string | null;
          expires_at: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["promo_codes"]["Row"], "created_at" | "uses"> & {
          created_at?: string;
          uses?: number;
        };
        Update: Partial<Database["public"]["Tables"]["promo_codes"]["Insert"]>;
      };

      waitlist_entries: {
        Row: {
          id: string;
          class_id: string;
          student_id: string;
          joined_at: string;
          notified_at: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["waitlist_entries"]["Row"], "joined_at"> & {
          joined_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["waitlist_entries"]["Insert"]>;
      };

      notification_log: {
        Row: {
          id: string;
          kind: string;
          target_email: string | null;
          target_phone: string | null;
          booking_id: string | null;
          sent_at: string;
          status: string;
        };
        Insert: Omit<Database["public"]["Tables"]["notification_log"]["Row"], "sent_at"> & {
          sent_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notification_log"]["Insert"]>;
      };

      usage_counters: {
        Row: {
          instructor_id: string;
          year_month: string;
          classes_count: number;
        };
        Insert: Database["public"]["Tables"]["usage_counters"]["Row"];
        Update: Partial<Database["public"]["Tables"]["usage_counters"]["Row"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

// ── Convenience row types ──────────────────────────────────────────────────────
export type Instructor = Database["public"]["Tables"]["instructors"]["Row"];
export type Class = Database["public"]["Tables"]["classes"]["Row"];
export type TicketType = Database["public"]["Tables"]["ticket_types"]["Row"];
export type Pack = Database["public"]["Tables"]["packs"]["Row"];
export type Student = Database["public"]["Tables"]["students"]["Row"];
export type StudentCredit = Database["public"]["Tables"]["student_credits"]["Row"];
export type Booking = Database["public"]["Tables"]["bookings"]["Row"];
export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export type PromoCode = Database["public"]["Tables"]["promo_codes"]["Row"];
export type WaitlistEntry = Database["public"]["Tables"]["waitlist_entries"]["Row"];

// ── Composite types used in UI ─────────────────────────────────────────────────
export type ClassWithTickets = Class & {
  ticket_types: TicketType[];
  bookings_count?: number;
};

export type BookingWithStudent = Booking & {
  student: Student;
  ticket_type: TicketType;
};

export type ClassWithRoster = Class & {
  ticket_types: TicketType[];
  bookings: BookingWithStudent[];
};
