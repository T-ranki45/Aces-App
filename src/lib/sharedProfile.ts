import type { User } from '../types';
import { requireSupabase } from './supabase';

type ProfileRow = {
  id: string;
  username: string | null;
  display_name: string;
  bio: string;
  avatar_path: string | null;
  banner_path: string | null;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdate = {
  username?: string | null;
  displayName?: string;
  bio?: string;
  avatarPath?: string | null;
  bannerPath?: string | null;
};

function mapProfile(row: ProfileRow): Pick<User, 'id' | 'name' | 'handle' | 'bio' | 'avatar' | 'banner'> {
  return {
    id: row.id,
    name: row.display_name,
    handle: row.username ?? '',
    bio: row.bio,
    // These fields are storage object paths, not public URLs.
    avatar: row.avatar_path ?? '',
    banner: row.banner_path ?? '',
  };
}

/**
 * Read the signed-in user's shared profile.
 * This intentionally does not create users or change the active Firebase auth flow.
 */
export async function getCurrentSharedProfile(): Promise<ReturnType<typeof mapProfile> | null> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();

  if (authError) throw authError;
  if (!authData.user) return null;

  const { data, error } = await client
    .from('profiles')
    .select('id, username, display_name, bio, avatar_path, banner_path, created_at, updated_at')
    .eq('id', authData.user.id)
    .maybeSingle();

  if (error) throw error;
  return data ? mapProfile(data as ProfileRow) : null;
}

/**
 * Update only the authenticated user's profile.
 * The database's profiles_update_owner RLS policy remains the final access control.
 */
export async function updateCurrentSharedProfile(
  updates: ProfileUpdate,
): Promise<ReturnType<typeof mapProfile>> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();

  if (authError) throw authError;
  if (!authData.user) throw new Error('Sign in to Supabase before updating your shared profile.');

  let usernameResult: ProfileRow | null = null;

  // Username changes use a database RPC with a case-insensitive unique index,
  // so concurrent claims cannot reserve the same handle.
  if (updates.username !== undefined) {
    const { data, error } = await client.rpc('set_my_username', {
      p_username: updates.username ?? '',
    });
    if (error) throw error;
    usernameResult = data as ProfileRow;
  }

  const patch: Record<string, string | null> = {};
  if (updates.displayName !== undefined) patch.display_name = updates.displayName.trim();
  if (updates.bio !== undefined) patch.bio = updates.bio;
  if (updates.avatarPath !== undefined) patch.avatar_path = updates.avatarPath;
  if (updates.bannerPath !== undefined) patch.banner_path = updates.bannerPath;

  if (Object.keys(patch).length === 0) {
    if (usernameResult) return mapProfile(usernameResult);
    const existing = await getCurrentSharedProfile();
    if (!existing) throw new Error('No shared profile exists for this account yet.');
    return existing;
  }

  const { data, error } = await client
    .from('profiles')
    .update(patch)
    .eq('id', authData.user.id)
    .select('id, username, display_name, bio, avatar_path, banner_path, created_at, updated_at')
    .single();

  if (error) throw error;
  return mapProfile(data as ProfileRow);
}
