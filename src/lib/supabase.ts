import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      admin: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          created_at?: string;
        };
      };
      employee: {
        Row: {
          id: string;
          full_name: string;
          email: string;
          phone: string | null;
          position: string;
          hire_date: string;
          salary: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          full_name: string;
          email: string;
          phone?: string | null;
          position: string;
          hire_date?: string;
          salary?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          email?: string;
          phone?: string | null;
          position?: string;
          hire_date?: string;
          salary?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      supplier: {
        Row: {
          id: string;
          name: string;
          contact_person: string | null;
          email: string | null;
          phone: string;
          address: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          contact_person?: string | null;
          email?: string | null;
          phone: string;
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          contact_person?: string | null;
          email?: string | null;
          phone?: string;
          address?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      product: {
        Row: {
          id: string;
          name: string;
          category: 'Groceries' | 'Household Items' | 'Basic Electronics';
          description: string | null;
          sku: string;
          price: number;
          cost: number;
          stock_quantity: number;
          reorder_level: number;
          supplier_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          category: 'Groceries' | 'Household Items' | 'Basic Electronics';
          description?: string | null;
          sku: string;
          price: number;
          cost: number;
          stock_quantity?: number;
          reorder_level?: number;
          supplier_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          category?: 'Groceries' | 'Household Items' | 'Basic Electronics';
          description?: string | null;
          sku?: string;
          price?: number;
          cost?: number;
          stock_quantity?: number;
          reorder_level?: number;
          supplier_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      sale: {
        Row: {
          id: string;
          sale_number: string;
          customer_name: string | null;
          customer_phone: string | null;
          employee_id: string | null;
          total_amount: number;
          payment_method: string;
          sale_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_number: string;
          customer_name?: string | null;
          customer_phone?: string | null;
          employee_id?: string | null;
          total_amount: number;
          payment_method: string;
          sale_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_number?: string;
          customer_name?: string | null;
          customer_phone?: string | null;
          employee_id?: string | null;
          total_amount?: number;
          payment_method?: string;
          sale_date?: string;
          created_at?: string;
        };
      };
      sale_details: {
        Row: {
          id: string;
          sale_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          subtotal: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_id: string;
          product_id?: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          subtotal: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_id?: string;
          product_id?: string | null;
          product_name?: string;
          quantity?: number;
          unit_price?: number;
          subtotal?: number;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          supplier_id: string | null;
          order_date: string;
          expected_delivery: string | null;
          status: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled';
          total_amount: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_number: string;
          supplier_id?: string | null;
          order_date?: string;
          expected_delivery?: string | null;
          status?: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled';
          total_amount?: number | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_number?: string;
          supplier_id?: string | null;
          order_date?: string;
          expected_delivery?: string | null;
          status?: 'Pending' | 'Confirmed' | 'Delivered' | 'Cancelled';
          total_amount?: number | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};
