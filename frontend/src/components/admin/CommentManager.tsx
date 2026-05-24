'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3003/api';

type CommentItem = {
  id: string; content: string; createdAt: string;
  momentId: string;
  moment?: { id: string; content: string };
  user?: { id: string; nickname: string | null; avatar: string | null };
  guestProfile?: { id: string; nickname: string; avatar: string | null; ipAddress?: string };
  parent?: { id: string; content: string } | null;
};

export default function CommentManager() {
  const queryClient = useQueryClient();
  const [momentFilter, setMomentFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-comments', momentFilter],
    queryFn: () => {
      const params: any = { pageSize: 100 };
      if (momentFilter) params.momentId = momentFilter;
      return axios.get(`${API}/comments`, { params }).then(r => r.data);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`${API}/comments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-comments'] }),
  });

  const blockMutation = useMutation({
    mutationFn: (ip: string) => axios.post(`${API}/site-settings/blocked-ips`, { ip, reason: '恶意评论' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['blocked-ips'] }),
  });

  const { data: myIpData } = useQuery({
    queryKey: ['my-ip'],
    queryFn: () => axios.get(`${API}/site-settings/my-ip`).then(r => r.data),
  });

  const myIp: string = myIpData?.ip || myIpData?.data?.ip || '';

  const { data: blockedData } = useQuery({
    queryKey: ['blocked-ips'],
    queryFn: () => axios.get(`${API}/site-settings/blocked-ips`).then(r => r.data),
  });

  const unblockMutation = useMutation({
    mutationFn: (ip: string) => axios.delete(`${API}/site-settings/blocked-ips/${ip}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['blocked-ips'] }),
  });

  const blockedIps: any[] = blockedData?.data || blockedData?.list || [];

  const comments: CommentItem[] = data?.list || data?.data?.list || [];
  const total = data?.total || data?.data?.total || 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <input
          className="velvet-input flex-1 text-sm"
          placeholder="按动态ID过滤..."
          value={momentFilter}
          onChange={e => setMomentFilter(e.target.value)}
        />
        <span className="text-cream-50/30 text-xs flex-shrink-0">{total} 条评论</span>
      </div>

      {isLoading ? (
        <div className="velvet-card text-center text-cream-50/40 p-6">加载中...</div>
      ) : comments.length === 0 ? (
        <div className="velvet-card text-center text-cream-50/40 py-10">暂无评论</div>
      ) : (
        <div className="space-y-1.5">
          {comments.map(c => (
            <div key={c.id} className="velvet-card p-3 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-cream-50/70 text-xs font-medium">
                    {c.user?.nickname || c.guestProfile?.nickname || '匿名'}
                  </span>
                  {c.parent && (
                    <span className="text-cream-50/30 text-[10px]">
                      回复: {c.parent.content.substring(0, 20)}...
                    </span>
                  )}
                  <span className="text-cream-50/25 text-[10px] ml-auto flex-shrink-0">
                    {new Date(c.createdAt).toLocaleDateString('zh-CN', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="text-cream-50/75 text-sm leading-relaxed">{c.content}</p>
                {c.moment && (
                  <p className="text-cream-50/25 text-[10px] mt-1 truncate">
                    动态: {c.moment.content.substring(0, 40)}...
                  </p>
                )}
                {c.guestProfile?.ipAddress && (
                  <p className="text-cream-50/20 text-[10px] mt-0.5 font-mono">IP: {c.guestProfile.ipAddress}</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                <button
                  className="text-rose-300/60 hover:text-rose-300 text-xs transition-colors"
                  onClick={() => { if (confirm('删除这条评论？')) deleteMutation.mutate(c.id); }}
                  disabled={deleteMutation.isPending}
                >删除</button>
                {c.guestProfile?.ipAddress && myIp && c.guestProfile.ipAddress === myIp ? (
                  <span className="text-rose-300/40 text-[10px]" title="这是你自己的 IP，封禁会导致无法访问">⚠️ 你的IP</span>
                ) : c.guestProfile?.ipAddress ? (
                  <button
                    className="text-amber-400/60 hover:text-amber-400 text-[10px] transition-colors"
                    onClick={() => {
                      if (confirm(`封禁 IP ${c.guestProfile!.ipAddress}？该用户将无法打开网站。`)) {
                        blockMutation.mutate(c.guestProfile!.ipAddress!);
                      }
                    }}
                    disabled={blockMutation.isPending}
                  >封禁IP</button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Blocked IPs */}
      <div className="hairline mt-6 mb-4" />
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="eyebrow">已封禁 IP（{blockedIps.length}）</p>
          {myIp && (
            <span className="text-cream-50/30 text-[10px] font-mono">我的 IP: {myIp}</span>
          )}
        </div>
        {blockedIps.length === 0 ? (
          <p className="text-cream-50/30 text-xs">暂无封禁</p>
        ) : (
          <div className="space-y-1">
            {blockedIps.map((b: any) => (
              <div key={b.ip} className="velvet-card p-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-cream-50/60 text-xs font-mono">{b.ip}</span>
                  <span className="text-cream-50/25 text-[10px]">{b.reason}</span>
                  <span className="text-cream-50/20 text-[10px]">{new Date(b.blockedAt).toLocaleDateString('zh-CN')}</span>
                </div>
                <button
                  className="text-aurora-mint/60 hover:text-aurora-mint text-[10px] flex-shrink-0 transition-colors"
                  onClick={() => { if (confirm(`解封 ${b.ip}？`)) unblockMutation.mutate(b.ip); }}
                >解封</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
