
import { supabase } from './supabase';

export const TIER_LIMITS = {
  FREE: 10,
  PRO: 100,
  STAR: 900,
  EXPERT: Infinity
};

export const DEEP_LEARNING_LIMITS = {
  FREE: 20,
  PRO: 100,
  STAR: 5000,
  EXPERT: 15000
};

export const TOOL_LIMITS_FREE = {
  summarizer: 5,
  'image-hd': 5,
  notes: 10,
  'ai-chat': 10,
  qrcode: 10,
  translator: Infinity, // Unlimited as requested
  'password-checker': Infinity,
  'python-ide': Infinity,
  'clicker': Infinity,
  'media-tools': Infinity
};

export type UserTier = 'FREE' | 'PRO' | 'STAR' | 'EXPERT';

export interface Subscription {
  tier: UserTier;
  expiresAt: number | null;
}

const USAGE_KEY = '7even_usage_stats';
const SUB_KEY = '7even_subscription';

export const getUsage = (userId: string, toolId: string): number => {
  const date = new Date().toISOString().split('T')[0];
  const stats = JSON.parse(localStorage.getItem(USAGE_KEY) || '{}');
  return stats[date]?.[userId]?.[toolId] || 0;
};

export const incrementUsage = (userId: string, toolId: string) => {
  const date = new Date().toISOString().split('T')[0];
  const stats = JSON.parse(localStorage.getItem(USAGE_KEY) || '{}');
  
  if (!stats[date]) stats[date] = {};
  if (!stats[date][userId]) stats[date][userId] = {};
  
  stats[date][userId][toolId] = (stats[date][userId][toolId] || 0) + 1;
  localStorage.setItem(USAGE_KEY, JSON.stringify(stats));
};

export const getSubscription = (userId: string): Subscription => {
  const subs = JSON.parse(localStorage.getItem(SUB_KEY) || '{}');
  const userSub = subs[userId];
  
  if (userSub && (userSub.tier === 'EXPERT' || userSub.expiresAt > Date.now())) {
    return userSub;
  }
  return { tier: 'FREE', expiresAt: null };
};

export const setSubscriptionLocally = (userId: string, tier: any) => {
  const subs = JSON.parse(localStorage.getItem(SUB_KEY) || '{}');
  subs[userId] = {
    tier: tier as UserTier,
    expiresAt: Date.now() + (365 * 24 * 60 * 60 * 1000)
  };
  localStorage.setItem(SUB_KEY, JSON.stringify(subs));
};

export const setSubscription = async (userId: string, tier: UserTier) => {
  setSubscriptionLocally(userId, tier);
  try {
    await supabase
      .from('profiles')
      .update({ tier })
      .eq('id', userId);
  } catch (e) {
    console.error("Gagal sinkronisasi Tier ke database:", e);
  }
};

export const getLimitForUser = (userId: string, toolId?: string): number => {
  const sub = getSubscription(userId);
  if (toolId === 'translator') return Infinity;
  if (toolId === 'deep_learning') return DEEP_LEARNING_LIMITS[sub.tier];

  if (sub.tier === 'FREE') {
    if (toolId && (TOOL_LIMITS_FREE as any)[toolId]) {
      return (TOOL_LIMITS_FREE as any)[toolId];
    }
    return 10;
  }
  
  if (sub.tier === 'PRO') return 100;
  return TIER_LIMITS[sub.tier as keyof typeof TIER_LIMITS] || 10;
};

// Added missing export to check if user can generate images based on tier
export const canGenerateImages = (tier: UserTier): boolean => {
  return tier === 'STAR' || tier === 'EXPERT';
};

// Added missing export to check tool access permissions
export const hasAiAccess = (tier: UserTier, toolId: string): boolean => {
  return true; // Limits are handled by getLimitForUser, so access is generally allowed until limit reached
};
