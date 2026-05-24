'use client';

/**
 * Aurora 极光背景层
 * 多个柔焦色斑 + 噪点 + 暗角 + 底部径向光晕
 * 背景固定，所有内容板块浮于其上
 */
export function AuroraBackground() {
  return (
    <>
      <div className="aurora-canvas">
        {/* 底部径向渐变基底 — 从深紫向四周消散 */}
        <div className="aurora-base" />
        <div className="aurora-blob aurora-blob-1" />
        <div className="aurora-blob aurora-blob-2" />
        <div className="aurora-blob aurora-blob-3" />
        <div className="aurora-blob aurora-blob-4" />
        {/* 第5个 blob：中央柔光，增加深度 */}
        <div className="aurora-blob aurora-blob-5" />
      </div>
      <div className="grain-overlay" />
      <div className="vignette" />
    </>
  );
}
