'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GuestLoginModalProps {
  isOpen: boolean;
  onLogin: (nickname: string, avatar: string | null) => void;
  onAnonymous: () => void;
  randomNickname: string;
  onRefreshNickname: () => void;
}

// 占位头像 - 彩色圆形 + emoji
const AVATAR_PLACEHOLDERS = [
  { color: 'bg-pink-200', emoji: '🐱' },
  { color: 'bg-amber-200', emoji: '🐶' },
  { color: 'bg-violet-200', emoji: '🦊' },
  { color: 'bg-emerald-200', emoji: '🐰' },
  { color: 'bg-sky-200', emoji: '🐼' },
  { color: 'bg-rose-200', emoji: '🦋' },
  { color: 'bg-purple-200', emoji: '🐙' },
  { color: 'bg-orange-200', emoji: '🦉' },
  { color: 'bg-teal-200', emoji: '🐳' },
  { color: 'bg-yellow-200', emoji: '🐸' },
];

export function GuestLoginModal({ isOpen, onLogin, onAnonymous, randomNickname, onRefreshNickname }: GuestLoginModalProps) {
  const [nickname, setNickname] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<number | null>(null);
  const nicknameRef = useRef<HTMLInputElement>(null);

  const handleUseRandom = () => {
    setNickname(randomNickname);
    onRefreshNickname();
  };

  const handleSubmit = () => {
    const name = nickname.trim() || randomNickname;
    const avatar = selectedAvatar !== null ? `avatar-${selectedAvatar}` : null;
    onLogin(name, avatar);
  };

  const isValid = nickname.trim().length > 0 || selectedAvatar !== null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto"
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
          >
            <h2 className="text-xl font-bold text-center text-gray-800 mb-2">
              欢迎来到记忆花园 🌸
            </h2>
            <p className="text-sm text-gray-500 text-center mb-6">
              选择你的昵称和头像，留下你的足迹吧
            </p>

            {/* 头像选择区域 - 旋转环绕 */}
            <div className="mb-6">
              <RotatingAvatarPicker
                selected={selectedAvatar}
                onSelect={setSelectedAvatar}
              />
            </div>

            {/* 昵称输入 */}
            <div className="mb-4">
              <div className="flex gap-2 items-center">
                <input
                  ref={nicknameRef}
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="输入你的昵称..."
                  maxLength={20}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white/80
                            focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent
                            text-gray-700 placeholder-gray-400 text-sm transition-all"
                />
                <button
                  onClick={handleUseRandom}
                  className="px-4 py-3 rounded-xl bg-gradient-to-r from-purple-400 to-pink-400
                            text-white text-sm font-medium hover:from-purple-500 hover:to-pink-500
                            transition-all shadow-md hover:shadow-lg whitespace-nowrap"
                >
                  🎲 随机
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2 pl-1">
                随机昵称：{randomNickname}
              </p>
            </div>

            {/* 按钮组 */}
            <div className="flex flex-col gap-3">
              <button
                onClick={handleSubmit}
                disabled={!isValid}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-400 to-rose-400
                          text-white font-semibold hover:from-pink-500 hover:to-rose-500
                          transition-all shadow-md hover:shadow-lg
                          disabled:opacity-50 disabled:cursor-not-allowed"
              >
                进入花园 ✨
              </button>
              <button
                onClick={onAnonymous}
                className="w-full py-3 rounded-xl border border-gray-200 bg-white/50
                          text-gray-500 text-sm hover:bg-gray-50 transition-all"
              >
                匿名进入（无法评论）
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 旋转头像选择器：中心大图 + 6个小头像环绕缓慢转动 */
function RotatingAvatarPicker({
  selected,
  onSelect,
}: {
  selected: number | null;
  onSelect: (index: number) => void;
}) {
  const ORBIT_RADIUS = 90;
  const CENTER_SIZE = 64;
  const ITEM_SIZE = 40;
  const VISIBLE_COUNT = 6;

  return (
    <div className="relative flex items-center justify-center" style={{ height: 220 }}>
      {/* 环绕旋转的轨道 */}
      <motion.div
        className="absolute"
        style={{ width: ORBIT_RADIUS * 2, height: ORBIT_RADIUS * 2 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      >
        {AVATAR_PLACEHOLDERS.slice(0, VISIBLE_COUNT).map((avatar, i) => {
          const angle = (i * 360) / VISIBLE_COUNT;
          const radians = (angle * Math.PI) / 180;
          const x = ORBIT_RADIUS + Math.cos(radians) * ORBIT_RADIUS - ITEM_SIZE / 2;
          const y = ORBIT_RADIUS + Math.sin(radians) * ORBIT_RADIUS - ITEM_SIZE / 2;
          const isSelected = selected === i;

          return (
            <motion.button
              key={i}
              className={`absolute ${avatar.color} rounded-full flex items-center justify-center
                         text-xl border-2 transition-all cursor-pointer
                         ${isSelected ? 'border-pink-500 scale-110 shadow-lg' : 'border-white/60 shadow-md hover:scale-105'}`}
              style={{
                left: x,
                top: y,
                width: ITEM_SIZE,
                height: ITEM_SIZE,
              }}
              onClick={() => onSelect(i)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              {avatar.emoji}
            </motion.button>
          );
        })}
      </motion.div>

      {/* 中心头像 */}
      <div className="absolute" style={{ width: ORBIT_RADIUS * 2, height: ORBIT_RADIUS * 2 }}>
        {selected !== null ? (
          <div
            className={`absolute rounded-full flex items-center justify-center text-3xl
                       border-4 border-pink-400 shadow-xl
                       ${AVATAR_PLACEHOLDERS[selected].color}`}
            style={{
              width: CENTER_SIZE,
              height: CENTER_SIZE,
              left: ORBIT_RADIUS - CENTER_SIZE / 2,
              top: ORBIT_RADIUS - CENTER_SIZE / 2,
            }}
          >
            {AVATAR_PLACEHOLDERS[selected].emoji}
          </div>
        ) : (
          <div
            className="absolute rounded-full bg-gray-100 border-2 border-dashed border-gray-300
                        flex items-center justify-center text-gray-300 text-3xl"
            style={{
              width: CENTER_SIZE,
              height: CENTER_SIZE,
              left: ORBIT_RADIUS - CENTER_SIZE / 2,
              top: ORBIT_RADIUS - CENTER_SIZE / 2,
            }}
          >
            👤
          </div>
        )}
      </div>
    </div>
  );
}