-- ============================================================
-- IRON BEAST App — Supabase 数据库初始化脚本
-- 在 Supabase 控制台 → SQL Editor 中粘贴并运行此脚本
-- ============================================================

-- 1. 创建用户档案表
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  gender      TEXT    NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female')),
  age         INTEGER,
  height      NUMERIC(5, 1),
  weight      NUMERIC(5, 1),
  activity_factor NUMERIC(4, 2) NOT NULL DEFAULT 1.55,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 开启行级安全策略（RLS）
--    确保每个用户只能读写自己的数据
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. 安全策略：用户只能操作自己的行
CREATE POLICY "Users can manage their own profile"
  ON public.profiles
  FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 4. 自动更新 updated_at 字段的触发器函数
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 5. 绑定触发器到 profiles 表
DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================
-- 完成！接下来请在 Supabase 控制台手动创建 Storage Bucket：
-- Storage → New bucket → 名称填 "avatars" → 勾选 Public → 创建
-- ============================================================
