// Supabase API service layer — all database operations
import { supabase } from './supabase';
import type {
  Profile,
  GuardianPair,
  RiskEvent,
  Alert,
  Device,
  RiskLevel,
} from '@/shared/types';

// ============================================================
// Profiles
// ============================================================

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function updateProfile(
  userId: string,
  updates: { name?: string; avatar_url?: string; role?: string },
) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

// ============================================================
// Guardian Pairs
// ============================================================

export async function getMyPairs(userId: string) {
  // Query both sides — user can be elder OR caregiver in different pairs
  const { data: asElder, error: e1 } = await supabase
    .from('guardian_pairs')
    .select('*')
    .eq('elder_id', userId)
    .eq('status', 'active');
  if (e1) throw e1;

  const { data: asCaregiver, error: e2 } = await supabase
    .from('guardian_pairs')
    .select('*')
    .eq('caregiver_id', userId)
    .eq('status', 'active');
  if (e2) throw e2;

  return [...(asElder ?? []), ...(asCaregiver ?? [])] as GuardianPair[];
}

export async function getPairedProfiles(userId: string) {
  const pairs = await getMyPairs(userId);
  if (!pairs.length) return [];

  // Get the OTHER person's ID from each pair
  const pairedIds = pairs.map((p) =>
    p.elder_id === userId ? p.caregiver_id : p.elder_id,
  );

  // Deduplicate
  const uniqueIds = [...new Set(pairedIds)];

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .in('id', uniqueIds);
  if (error) throw error;
  return data as Profile[];
}

export async function unpair(pairId: string) {
  const { error } = await supabase
    .from('guardian_pairs')
    .update({ status: 'inactive' })
    .eq('id', pairId);
  if (error) throw error;
}

// ============================================================
// Pairing (via Edge Functions)
// ============================================================

async function invokeEdgeFunction(name: string, body: Record<string, unknown>) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Chưa đăng nhập');

  const url = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/functions/v1/${name}`;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

  console.log(`[Edge] Calling ${name}`);
  console.log(`[Edge] URL: ${url}`);
  console.log(`[Edge] Token: ${session.access_token.substring(0, 20)}...`);
  console.log(`[Edge] ApiKey: ${anonKey.substring(0, 20)}...`);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  console.log(`[Edge] Response ${response.status}: ${text.substring(0, 200)}`);

  if (!response.ok) {
    let errMsg = `Lỗi ${response.status}`;
    try {
      const errData = JSON.parse(text);
      errMsg = errData.error ?? errData.msg ?? errData.message ?? errMsg;
    } catch {}
    throw new Error(errMsg);
  }

  const data = JSON.parse(text);
  if (data.error) throw new Error(data.error);
  return data;
}

export async function createPairingToken() {
  const data = await invokeEdgeFunction('create-pairing', {});
  return data as { token: string; user_id: string; expires_at: string };
}

export async function acceptPairing(token: string) {
  const data = await invokeEdgeFunction('accept-pairing', { token });
  return data as { pair: GuardianPair; paired_with: { id: string; name: string; role: string } | null };
}

// ============================================================
// Risk Events
// ============================================================

export async function getRiskEvents(
  userId: string,
  options?: {
    limit?: number;
    cursor?: string; // created_at cursor for pagination
    riskLevel?: RiskLevel;
  },
) {
  let query = supabase
    .from('risk_events')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 20);

  if (options?.cursor) {
    query = query.lt('created_at', options.cursor);
  }
  if (options?.riskLevel) {
    query = query.eq('risk_level', options.riskLevel);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as RiskEvent[];
}

export async function getRiskEventsForElders(
  elderIds: string[],
  options?: { limit?: number; cursor?: string },
) {
  let query = supabase
    .from('risk_events')
    .select('*')
    .in('user_id', elderIds)
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 20);

  if (options?.cursor) {
    query = query.lt('created_at', options.cursor);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as RiskEvent[];
}

export async function getRiskEventStats(userId: string) {
  const oneWeekAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data, error } = await supabase
    .from('risk_events')
    .select('type, risk_level')
    .eq('user_id', userId)
    .gte('created_at', oneWeekAgo);

  if (error) throw error;

  const events = data ?? [];
  const total = events.length;
  const byType = { sms_scam: 0, phishing_url: 0, suspicious_content: 0 };
  const byLevel = { safe: 0, low: 0, medium: 0, high: 0, critical: 0 };

  for (const e of events) {
    if (e.type in byType) byType[e.type as keyof typeof byType]++;
    if (e.risk_level in byLevel) byLevel[e.risk_level as keyof typeof byLevel]++;
  }

  return { total, byType, byLevel };
}

// ============================================================
// Analyze Risk (via Edge Function)
// ============================================================

export async function analyzeRisk(params: {
  type: 'sms_scam' | 'phishing_url' | 'suspicious_content';
  content: string;
  deviceId?: string;
}) {
  const data = await invokeEdgeFunction('analyze-risk', params);
  return data as {
    risk_event: RiskEvent;
    alerts_created: number;
    duplicate?: boolean;
    analysis: { risk_level: RiskLevel; confidence: number; explanation: string };
  };
}

// ============================================================
// Alerts
// ============================================================

export async function getAlerts(
  userId: string,
  role: 'elder' | 'caregiver',
  options?: {
    limit?: number;
    cursor?: string;
    status?: string;
  },
) {
  const column = role === 'elder' ? 'elder_id' : 'caregiver_id';
  let query = supabase
    .from('alerts')
    .select('*, risk_events(*), elder:profiles!alerts_elder_id_fkey(*)')
    .eq(column, userId)
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 20);

  if (options?.cursor) {
    query = query.lt('created_at', options.cursor);
  }
  if (options?.status) {
    query = query.eq('status', options.status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function acknowledgeAlert(alertId: string) {
  const { data, error } = await supabase
    .from('alerts')
    .update({
      status: 'acknowledged',
      acknowledged_at: new Date().toISOString(),
    })
    .eq('id', alertId)
    .select()
    .single();
  if (error) throw error;
  return data as Alert;
}

// ============================================================
// Devices (FCM Token)
// ============================================================

export async function registerDevice(params: {
  userId: string;
  fcmToken: string;
  platform: 'ios' | 'android';
}) {
  const { data, error } = await supabase
    .from('devices')
    .upsert(
      {
        user_id: params.userId,
        fcm_token: params.fcmToken,
        platform: params.platform,
      },
      { onConflict: 'user_id,fcm_token' },
    )
    .select()
    .single();
  if (error) throw error;
  return data as Device;
}

export async function removeDevice(userId: string, fcmToken: string) {
  const { error } = await supabase
    .from('devices')
    .delete()
    .eq('user_id', userId)
    .eq('fcm_token', fcmToken);
  if (error) throw error;
}

// ============================================================
// Posts (Community)
// ============================================================

export async function getPosts(options?: { groupTag?: string; limit?: number; cursor?: string }) {
  let query = supabase
    .from('posts')
    .select('*, author:profiles!posts_user_id_fkey(id, name, avatar_url, role), post_likes:likes(reaction)')
    .order('created_at', { ascending: false })
    .limit(options?.limit ?? 20);

  if (options?.groupTag) {
    query = query.eq('group_tag', options.groupTag);
  }
  if (options?.cursor) {
    query = query.lt('created_at', options.cursor);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function createPost(params: { content: string; imageUrl?: string; groupTag?: string; visibility?: 'public' | 'friends' | 'private' }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // 1. AI moderation — analyze content for risk
  let aiResult: { risk_level: string; explanation: string; confidence: number } | null = null;
  try {
    const analysis = await analyzeRisk({
      type: 'suspicious_content',
      content: params.content,
    });
    aiResult = analysis.analysis;
  } catch {
    // AI analysis failed — still allow post
  }

  // 2. Save post with risk_level
  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      content: params.content,
      image_url: params.imageUrl ?? null,
      group_tag: params.groupTag ?? null,
      risk_level: aiResult?.risk_level ?? null,
      visibility: params.visibility ?? 'public',
    })
    .select('*, author:profiles!posts_user_id_fkey(id, name, avatar_url, role)')
    .single();
  if (error) throw error;

  return { ...data, ai_moderation: aiResult };
}

export async function deletePost(postId: string) {
  const { error } = await supabase.from('posts').delete().eq('id', postId);
  if (error) throw error;
}

// ============================================================
// Comments
// ============================================================

export async function getComments(postId: string) {
  const { data, error } = await supabase
    .from('comments')
    .select('*, author:profiles!comments_user_id_fkey(id, name, avatar_url, role)')
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data;
}

export async function createComment(postId: string, content: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: user.id, content })
    .select('*, author:profiles!comments_user_id_fkey(id, name, avatar_url, role)')
    .single();
  if (error) throw error;
  return data;
}

// ============================================================
// Likes
// ============================================================

export async function toggleLike(postId: string, reaction: string = 'like') {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data: existing } = await supabase
    .from('likes')
    .select('id, reaction')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .single();

  if (existing) {
    if (existing.reaction === reaction) {
      // Same reaction → unlike
      await supabase.from('likes').delete().eq('id', existing.id);
      return { liked: false, reaction: null };
    } else {
      // Different reaction → update
      await supabase.from('likes').update({ reaction }).eq('id', existing.id);
      return { liked: true, reaction };
    }
  } else {
    await supabase.from('likes').insert({ post_id: postId, user_id: user.id, reaction });
    return { liked: true, reaction };
  }
}

export async function getMyLikes(postIds: string[]) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !postIds.length) return [];

  const { data, error } = await supabase
    .from('likes')
    .select('post_id, reaction')
    .eq('user_id', user.id)
    .in('post_id', postIds);
  if (error) throw error;
  return (data ?? []) as { post_id: string; reaction: string }[];
}

export async function getPostReactions(postId: string) {
  const { data, error } = await supabase
    .from('likes')
    .select('reaction')
    .eq('post_id', postId);
  if (error) throw error;

  // Count by reaction type
  const counts: Record<string, number> = {};
  for (const l of data ?? []) {
    counts[l.reaction] = (counts[l.reaction] ?? 0) + 1;
  }
  return counts;
}

// ============================================================
// Friendships
// ============================================================

export async function searchUsers(query: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .neq('id', user.id)
    .ilike('name', `%${query}%`)
    .limit(20);
  if (error) throw error;
  return data as Profile[];
}

export async function sendFriendRequest(receiverId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('friendships')
    .upsert({
      requester_id: user.id,
      receiver_id: receiverId,
      status: 'pending',
    }, { onConflict: 'requester_id,receiver_id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function respondFriendRequest(friendshipId: string, accept: boolean) {
  const { data, error } = await supabase
    .from('friendships')
    .update({ status: accept ? 'accepted' : 'rejected' })
    .eq('id', friendshipId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function removeFriend(friendshipId: string) {
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId);
  if (error) throw error;
}

export async function getMyFriends() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('friendships')
    .select('*, requester:profiles!friendships_requester_id_fkey(id, name, avatar_url, role), receiver:profiles!friendships_receiver_id_fkey(id, name, avatar_url, role)')
    .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
    .eq('status', 'accepted');
  if (error) throw error;
  return data;
}

export async function getPendingRequests() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('friendships')
    .select('*, requester:profiles!friendships_requester_id_fkey(id, name, avatar_url, role)')
    .eq('receiver_id', user.id)
    .eq('status', 'pending');
  if (error) throw error;
  return data;
}

export async function getFriendshipStatus(otherUserId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('friendships')
    .select('*')
    .or(`and(requester_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},receiver_id.eq.${user.id})`)
    .limit(1)
    .single();
  return data;
}

// ============================================================
// Storage
// ============================================================

export async function uploadAvatar(userId: string, file: {
  uri: string;
  type: string;
  name: string;
}) {
  const filePath = `${userId}/avatar.${file.name.split('.').pop()}`;
  const formData = new FormData();
  formData.append('file', file as unknown as Blob);

  const { error } = await supabase.storage
    .from('avatars')
    .upload(filePath, formData, { upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  return data.publicUrl;
}
