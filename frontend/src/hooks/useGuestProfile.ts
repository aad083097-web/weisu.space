import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'memgarden_guest';

export interface GuestProfile {
  guestId: string;
  nickname: string;
  avatar: string | null;
}

function generateRandomNickname(): string {
  const adjectives = ['温柔','安静','流浪','发呆','微笑','晚风','星空','海边','山间','云端'];
  const nouns = ['的猫','的兔','的狐','的鹿','鲸鱼','飞鸟','萤火','蒲公英','风铃草','月光下'];
  return adjectives[Math.floor(Math.random() * adjectives.length)] + nouns[Math.floor(Math.random() * nouns.length)];
}

export function useGuestProfile() {
  const [profile, setProfile] = useState<GuestProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Only accept valid profiles (must have guestId)
        if (parsed.guestId) {
          setProfile(parsed);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setLoading(false);
  }, []);

  const saveProfile = useCallback(async (nickname: string, avatar: string | null) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/guest-profiles/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname, avatar }),
    });
    const body = await res.json();
    // API returns { success, data: { guestId, nickname, avatar } }
    const d = body.data || body;
    const newProfile: GuestProfile = {
      guestId: d.guestId,
      nickname: d.nickname,
      avatar: d.avatar,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProfile));
    setProfile(newProfile);
    return newProfile;
  }, []);

  const clearProfile = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(null);
  }, []);

  const getRandomNickname = useCallback(() => generateRandomNickname(), []);

  return {
    profile,
    loading,
    isLoggedIn: !!profile,
    canComment: !!profile,
    saveProfile,
    clearProfile,
    getRandomNickname,
  };
}
