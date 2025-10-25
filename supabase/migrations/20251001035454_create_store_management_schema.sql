/*
  # Olegile's General Deal Store Management System - Database Schema

  1. New Tables
    - `admin`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text, unique, not null)
      - `full_name` (text, not null)
      - `created_at` (timestamptz, default now())
    
    - `employee`
      - `id` (uuid, primary key)
      - `full_name` (text, not null)
      - `email` (text, unique, not null)
      - `phone` (text)
      - `position` (text, not null)
      - `hire_date` (date, default today)
      - `salary` (decimal)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `supplier`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `contact_person` (text)
      - `email` (text)
      - `phone` (text, not null)
      - `address` (text)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `product`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `category` (text, not null) - Groceries, Household Items, Basic Electronics
      - `description` (text)
      - `sku` (text, unique, not null)
      - `price` (decimal, not null)
      - `cost` (decimal, not null)
      - `stock_quantity` (integer, not null, default 0)
      - `reorder_level` (integer, default 10)
      - `supplier_id` (uuid, references supplier)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `sale`
      - `id` (uuid, primary key)
      - `sale_number` (text, unique, not null)
      - `customer_name` (text)
      - `customer_phone` (text)
      - `employee_id` (uuid, references employee)
      - `total_amount` (decimal, not null)
      - `payment_method` (text, not null)
      - `sale_date` (timestamptz, default now())
      - `created_at` (timestamptz, default now())
    
    - `sale_details`
      - `id` (uuid, primary key)
      - `sale_id` (uuid, references sale, on delete cascade)
      - `product_id` (uuid, references product)
      - `product_name` (text, not null)
      - `quantity` (integer, not null)
      - `unit_price` (decimal, not null)
      - `subtotal` (decimal, not null)
      - `created_at` (timestamptz, default now())
    
    - `orders` (Purchase Orders)
      - `id` (uuid, primary key)
      - `order_number` (text, unique, not null)
      - `supplier_id` (uuid, references supplier)
      - `order_date` (timestamptz, default now())
      - `expected_delivery` (date)
      - `status` (text, default 'Pending')
      - `total_amount` (decimal)
      - `notes` (text)
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage all data
    - Employees and admins can perform all operations
  
  3. Important Notes
    - Stock levels below 10 units trigger alerts (handled in application)
    - All sales recorded with timestamp and product details
    - Customer data will be encrypted at application level where needed
    - Products categorized into: Groceries, Household Items, Basic Electronics
*/

-- Create Admin table
CREATE TABLE IF NOT EXISTS admin (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admin ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view own profile"
  ON admin FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can update own profile"
  ON admin FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create Employee table
CREATE TABLE IF NOT EXISTS employee (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  position text NOT NULL,
  hire_date date DEFAULT CURRENT_DATE,
  salary decimal(10, 2),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE employee ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view employees"
  ON employee FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert employees"
  ON employee FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update employees"
  ON employee FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete employees"
  ON employee FOR DELETE
  TO authenticated
  USING (true);

-- Create Supplier table
CREATE TABLE IF NOT EXISTS supplier (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_person text,
  email text,
  phone text NOT NULL,
  address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE supplier ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view suppliers"
  ON supplier FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert suppliers"
  ON supplier FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update suppliers"
  ON supplier FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete suppliers"
  ON supplier FOR DELETE
  TO authenticated
  USING (true);

-- Create Product table
CREATE TABLE IF NOT EXISTS product (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Groceries', 'Household Items', 'Basic Electronics')),
  description text,
  sku text UNIQUE NOT NULL,
  price decimal(10, 2) NOT NULL,
  cost decimal(10, 2) NOT NULL,
  stock_quantity integer NOT NULL DEFAULT 0,
  reorder_level integer DEFAULT 10,
  supplier_id uuid REFERENCES supplier(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE product ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view products"
  ON product FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert products"
  ON product FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON product FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products"
  ON product FOR DELETE
  TO authenticated
  USING (true);

-- Create Sale table
CREATE TABLE IF NOT EXISTS sale (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_number text UNIQUE NOT NULL,
  customer_name text,
  customer_phone text,
  employee_id uuid REFERENCES employee(id) ON DELETE SET NULL,
  total_amount decimal(10, 2) NOT NULL,
  payment_method text NOT NULL,
  sale_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sale ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sales"
  ON sale FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert sales"
  ON sale FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update sales"
  ON sale FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete sales"
  ON sale FOR DELETE
  TO authenticated
  USING (true);

-- Create Sale Details table
CREATE TABLE IF NOT EXISTS sale_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid REFERENCES sale(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES product(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price decimal(10, 2) NOT NULL,
  subtotal decimal(10, 2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE sale_details ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view sale details"
  ON sale_details FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert sale details"
  ON sale_details FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update sale details"
  ON sale_details FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete sale details"
  ON sale_details FOR DELETE
  TO authenticated
  USING (true);

-- Create Orders (Purchase Orders) table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  supplier_id uuid REFERENCES supplier(id) ON DELETE SET NULL,
  order_date timestamptz DEFAULT now(),
  expected_delivery date,
  status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Delivered', 'Cancelled')),
  total_amount decimal(10, 2),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_product_category ON product(category);
CREATE INDEX IF NOT EXISTS idx_product_stock ON product(stock_quantity);
CREATE INDEX IF NOT EXISTS idx_sale_date ON sale(sale_date);
CREATE INDEX IF NOT EXISTS idx_sale_details_sale_id ON sale_details(sale_id);
CREATE INDEX IF NOT EXISTS idx_orders_supplier_id ON orders(supplier_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_employee_updated_at BEFORE UPDATE ON employee
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_supplier_updated_at BEFORE UPDATE ON supplier
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_updated_at BEFORE UPDATE ON product
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();