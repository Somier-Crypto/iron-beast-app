import { supabase } from './supabase';
import { UserData } from '../App';

/** 从 Supabase 加载用户档案 */
export async function loadProfile(userId: string): Promise<UserData | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) return null;

  return {
    gender: (data.gender as 'male' | 'female') ?? 'male',
    age: data.age ?? '',
    height: data.height ?? '',
    weight: data.weight ?? '',
    activityFactor: data.activity_factor ?? 1.55,
    avatarUrl: data.avatar_url ?? undefined,
  };
}

/** 保存用户档案到 Supabase */
export async function saveProfile(userId: string, userData: UserData): Promise<void> {
  // 允许存储压缩后的 Base64 头像（已在 Profile.tsx 中压缩到 ~20KB）
  // 如果超过 200KB 的 Base64，跳过头像保存以防止超大请求
  const avatarUrl = userData.avatarUrl;
  const isLargeBase64 =
    avatarUrl?.startsWith('data:') && avatarUrl.length > 200_000;

  const avatarToSave = isLargeBase64 ? undefined : (avatarUrl ?? null);

  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    gender: userData.gender,
    age: userData.age === '' ? null : userData.age,
    height: userData.height === '' ? null : userData.height,
    weight: userData.weight === '' ? null : userData.weight,
    activity_factor: userData.activityFactor,
    ...(avatarToSave !== undefined && { avatar_url: avatarToSave }),
    updated_at: new Date().toISOString(),
  });

  if (error) throw error;
}
