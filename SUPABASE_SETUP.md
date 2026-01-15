# Supabase Setup Guide for Prajwalan 2k26

This guide will help you set up Supabase for the Hackathon Task Tracker application.

## Step 1: Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and sign in or create an account
2. Click "New Project"
3. Enter your project details:
   - **Name**: `prajwalan-2k26`
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose the closest to you
4. Click "Create new project" and wait for it to be ready

## Step 2: Get Your API Keys

1. Go to **Settings** → **API** in your Supabase dashboard
2. Copy the following values:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** key → `SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_KEY`

## Step 3: Create Database Tables

Go to **SQL Editor** in your Supabase dashboard and run the following SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create rounds table first (no dependencies)
CREATE TABLE rounds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  status VARCHAR(20) DEFAULT 'upcoming' CHECK (status IN ('active', 'completed', 'upcoming')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create teams table (references rounds)
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  team_lead_user_id UUID,
  is_active BOOLEAN DEFAULT true,
  current_round_id UUID REFERENCES rounds(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table (references teams)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'team_lead')),
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key from teams to users (now that users table exists)
ALTER TABLE teams 
ADD CONSTRAINT fk_team_lead 
FOREIGN KEY (team_lead_user_id) REFERENCES users(id) ON DELETE SET NULL;

-- Create tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  round_id UUID REFERENCES rounds(id) ON DELETE CASCADE,
  given TEXT NOT NULL,
  to_do TEXT NOT NULL,
  priority VARCHAR(20) DEFAULT 'normal' CHECK (priority IN ('mandatory', 'normal')),
  admin_status VARCHAR(20) DEFAULT 'not_completed' CHECK (admin_status IN ('done', 'in_progress', 'not_completed')),
  admin_remark TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_tasks_team_id ON tasks(team_id);
CREATE INDEX idx_tasks_round_id ON tasks(round_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_team_id ON users(team_id);
```

## Step 4: Create Initial Admin User

Run this SQL to create your first admin user (change the email and password hash):

```sql
-- First, generate a password hash using bcrypt
-- The password below is: admin123 (YOU SHOULD CHANGE THIS!)
-- Hash generated using bcrypt with 10 rounds

INSERT INTO users (email, password_hash, role)
VALUES (
  'admin@prajwalan.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin'
);
```

> **Note**: The default password is `password`. Change this immediately after first login by deleting and recreating the admin user!

## Step 5: Configure Environment Variables

Update the `.env` file in the `backend` folder:

```env
SUPABASE_URL=your_project_url_here
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_KEY=your_service_role_key_here
JWT_SECRET=your_very_long_random_secret_key_here
PORT=5000
```

### Generating a JWT Secret

Run this in your terminal to generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Step 6: Disable Row Level Security (RLS)

For simplicity, we're using the service role key which bypasses RLS. If you want to enable RLS:

1. Go to **Authentication** → **Policies**
2. Create appropriate policies for each table

## Troubleshooting

### Common Issues

1. **"relation does not exist" error**
   - Make sure you ran the SQL in the correct order
   - Check that the tables were created in the Table Editor

2. **"Invalid credentials" on login**
   - Verify the admin user was created with the correct password hash
   - Check that `SUPABASE_SERVICE_KEY` is set correctly

3. **"Missing Supabase environment variables"**
   - Ensure all three Supabase env variables are set in `.env`
   - Restart the backend server after changing `.env`

## Security Notes

- Never commit `.env` files to version control
- Use strong passwords for admin accounts
- In production, consider enabling RLS for additional security
- Rotate the `service_role` key periodically
