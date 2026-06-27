export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          age: number | null;
          interests: string[] | null;
          financial_knowledge: 'beginner' | 'intermediate' | 'advanced' | null;
          goals: Json | null;
          health_score: number | null;
          simulation_age: number | null;
          net_worth: number | null;
          created_at: string | null;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          age?: number | null;
          interests?: string[] | null;
          financial_knowledge?: 'beginner' | 'intermediate' | 'advanced' | null;
          goals?: Json | null;
          health_score?: number | null;
          simulation_age?: number | null;
          net_worth?: number | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          age?: number | null;
          interests?: string[] | null;
          financial_knowledge?: 'beginner' | 'intermediate' | 'advanced' | null;
          goals?: Json | null;
          health_score?: number | null;
          simulation_age?: number | null;
          net_worth?: number | null;
          created_at?: string | null;
        };
      };
      scenarios: {
        Row: {
          id: string;
          user_id: string;
          scenario_ref: string | null;
          title: string | null;
          description: string | null;
          options: Json | null;
          user_choice: number | null;
          ai_feedback: string | null;
          impact: Json | null;
          sequence_number: number | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          scenario_ref?: string | null;
          title?: string | null;
          description?: string | null;
          options?: Json | null;
          user_choice?: number | null;
          ai_feedback?: string | null;
          impact?: Json | null;
          sequence_number?: number | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          scenario_ref?: string | null;
          title?: string | null;
          description?: string | null;
          options?: Json | null;
          user_choice?: number | null;
          ai_feedback?: string | null;
          impact?: Json | null;
          sequence_number?: number | null;
          created_at?: string | null;
        };
      };
      portfolio: {
        Row: {
          id: string;
          user_id: string;
          cash_balance: number | null;
          total_value: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          cash_balance?: number | null;
          total_value?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          cash_balance?: number | null;
          total_value?: number | null;
        };
      };
      holdings: {
        Row: {
          id: string;
          portfolio_id: string;
          symbol: string;
          asset_type: 'stock' | 'crypto';
          quantity: number | null;
          avg_price: number | null;
        };
        Insert: {
          id?: string;
          portfolio_id: string;
          symbol: string;
          asset_type: 'stock' | 'crypto';
          quantity?: number | null;
          avg_price?: number | null;
        };
        Update: {
          id?: string;
          portfolio_id?: string;
          symbol?: string;
          asset_type?: 'stock' | 'crypto';
          quantity?: number | null;
          avg_price?: number | null;
        };
      };
      transactions: {
        Row: {
          id: string;
          portfolio_id: string;
          symbol: string;
          asset_type: 'stock' | 'crypto';
          side: 'buy' | 'sell';
          quantity: number;
          price: number;
          timestamp: string | null;
        };
        Insert: {
          id?: string;
          portfolio_id: string;
          symbol: string;
          asset_type: 'stock' | 'crypto';
          side: 'buy' | 'sell';
          quantity: number;
          price: number;
          timestamp?: string | null;
        };
        Update: {
          id?: string;
          portfolio_id?: string;
          symbol?: string;
          asset_type?: 'stock' | 'crypto';
          side?: 'buy' | 'sell';
          quantity?: number;
          price?: number;
          timestamp?: string | null;
        };
      };
      mentor_messages: {
        Row: {
          id: string;
          user_id: string;
          role: 'user' | 'assistant';
          content: string;
          context: Json | null;
          created_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          role: 'user' | 'assistant';
          content: string;
          context?: Json | null;
          created_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          role?: 'user' | 'assistant';
          content?: string;
          context?: Json | null;
          created_at?: string | null;
        };
      };
      achievements: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          badge_name: string;
          unlocked_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_id: string;
          badge_name: string;
          unlocked_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_id?: string;
          badge_name?: string;
          unlocked_at?: string | null;
        };
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
    CompositeTypes: {};
  };
};
