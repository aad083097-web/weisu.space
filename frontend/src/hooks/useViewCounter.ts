'use client';

import { useEffect, useState, useRef } from 'react';
import { api } from '@/services/api';

export function useViewCounter() {
  const [totalViews, setTotalViews] = useState<number | null>(null);
  const recorded = useRef(false);

  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;

    // 记录一次访问，获取总浏览量
    api.post('/analytics/view').then((res: any) => {
      if (res?.data?.totalViews != null) {
        setTotalViews(res.data.totalViews);
      }
    }).catch(() => {
      // 静默失败，不影响用户体验
    });
  }, []);

  return totalViews;
}