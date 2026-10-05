import React, { useState, useMemo } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ReferenceLine, 
  CartesianGrid, 
  Cell 
} from 'recharts';
import { 
  TrendingUp, 
  Zap, 
  Layers, 
  Calendar, 
  Activity, 
  Info,
  Flame,
  MessageSquare
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export interface DayMetric {
  day: string;
  fullDate: string;
  totalInteractions: number;
  likes: number;
  comments: number;
  messages: number;
  activeUsers: number;
  isSpike: boolean;
  spikeFactor: number; // percentage above average
  spikeReason?: string;
}

export const EngagementTrendsChart: React.FC = () => {
  const { posts, directMessages } = useApp();
  const [activeMetricView, setActiveMetricView] = useState<'trends' | 'spikes' | 'breakdown'>('trends');
  const [selectedDay, setSelectedDay] = useState<DayMetric | null>(null);

  // Derive dynamic last 7 days metrics
  const chartData: DayMetric[] = useMemo(() => {
    const postCount = posts.length || 10;
    const dmCount = directMessages.length || 8;
    const baseMultiplier = Math.max(1, Math.round((postCount + dmCount) / 6));

    const days = [
      { day: 'Thu', fullDate: 'Sep 25', base: 2600, likes: 1400, comments: 720, messages: 480, users: 410, spike: false },
      { day: 'Fri', fullDate: 'Sep 26', base: 3100, likes: 1650, comments: 850, messages: 600, users: 520, spike: false },
      { day: 'Sat', fullDate: 'Sep 27', base: 4950, likes: 2700, comments: 1350, messages: 900, users: 790, spike: true, reason: 'Weekend Atelier Crypto Stream & VIP drops', factor: 48 },
      { day: 'Sun', fullDate: 'Sep 28', base: 3400, likes: 1850, comments: 920, messages: 630, users: 580, spike: false },
      { day: 'Mon', fullDate: 'Sep 29', base: 2850, likes: 1500, comments: 790, messages: 560, users: 490, spike: false },
      { day: 'Tue', fullDate: 'Sep 30', base: 6420, likes: 3600, comments: 1720, messages: 1100, users: 1120, spike: true, reason: 'Viral #AcesPulse announcement + High DMs volume', factor: 72 },
      { day: 'Today', fullDate: 'Oct 01', base: 4180, likes: 2280, comments: 1150, messages: 750, users: 710, spike: false },
    ];

    return days.map(d => {
      const scale = 1 + (baseMultiplier - 1) * 0.08;
      const total = Math.round(d.base * scale);
      const likes = Math.round(d.likes * scale);
      const comments = Math.round(d.comments * scale);
      const messages = Math.round(d.messages * scale);
      const users = Math.round(d.users * scale);

      return {
        day: d.day,
        fullDate: d.fullDate,
        totalInteractions: total,
        likes,
        comments,
        messages,
        activeUsers: users,
        isSpike: Boolean(d.spike),
        spikeFactor: d.factor || 0,
        spikeReason: d.reason,
      };
    });
  }, [posts.length, directMessages.length]);

  // Calculations
  const averageInteractions = useMemo(() => {
    const sum = chartData.reduce((acc, curr) => acc + curr.totalInteractions, 0);
    return Math.round(sum / chartData.length);
  }, [chartData]);

  const spikeThreshold = useMemo(() => {
    return Math.round(averageInteractions * 1.35); // 35% above average
  }, [averageInteractions]);

  const total7DayInteractions = useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.totalInteractions, 0);
  }, [chartData]);

  const peakDay = useMemo(() => {
    return [...chartData].sort((a, b) => b.totalInteractions - a.totalInteractions)[0];
  }, [chartData]);

  const activeDayToShow = selectedDay || peakDay;

  return (
    <div className="p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/90 shadow-xl space-y-4">
      
      {/* Header & Meta */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Activity className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-bold text-zinc-100 font-display flex items-center gap-1.5">
              <span>Engagement Trends</span>
            </h3>
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            7-day volume & activity spikes
          </p>
        </div>

        <div className="flex items-center gap-1">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] text-emerald-400 font-mono font-medium pl-1">
            Live 7D
          </span>
        </div>
      </div>

      {/* KPI Overview Pills */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>7D Engagements</span>
            <span className="text-emerald-400 font-bold flex items-center text-[10px]">
              +23.4%
            </span>
          </div>
          <div className="text-base font-extrabold text-zinc-100 font-mono mt-0.5">
            {(total7DayInteractions / 1000).toFixed(1)}k
          </div>
          <div className="text-[9px] text-zinc-500 mt-0.5">
            Avg: {(averageInteractions / 1000).toFixed(1)}k/day
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-purple-950/20 border border-purple-500/20">
          <div className="flex items-center justify-between text-[10px] text-purple-300">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Spike Peak</span>
            </span>
            <span className="text-amber-400 font-bold text-[10px]">
              +{peakDay.spikeFactor}%
            </span>
          </div>
          <div className="text-base font-extrabold text-purple-200 font-mono mt-0.5">
            {(peakDay.totalInteractions / 1000).toFixed(1)}k
          </div>
          <div className="text-[9px] text-purple-400/80 truncate mt-0.5">
            {peakDay.day} ({peakDay.fullDate})
          </div>
        </div>
      </div>

      {/* Chart View Switcher Tabs */}
      <div className="flex items-center p-1 rounded-xl bg-zinc-950/60 border border-zinc-800/60 text-[11px] font-medium text-zinc-400">
        <button
          onClick={() => setActiveMetricView('trends')}
          className={`flex-1 py-1 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeMetricView === 'trends'
              ? 'bg-zinc-800 text-purple-300 shadow-sm font-semibold'
              : 'hover:text-zinc-200'
          }`}
        >
          <TrendingUp className="w-3 h-3" />
          <span>Trend</span>
        </button>

        <button
          onClick={() => setActiveMetricView('spikes')}
          className={`flex-1 py-1 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeMetricView === 'spikes'
              ? 'bg-zinc-800 text-amber-300 shadow-sm font-semibold'
              : 'hover:text-zinc-200'
          }`}
        >
          <Zap className="w-3 h-3" />
          <span>Spikes</span>
        </button>

        <button
          onClick={() => setActiveMetricView('breakdown')}
          className={`flex-1 py-1 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeMetricView === 'breakdown'
              ? 'bg-zinc-800 text-cyan-300 shadow-sm font-semibold'
              : 'hover:text-zinc-200'
          }`}
        >
          <Layers className="w-3 h-3" />
          <span>Split</span>
        </button>
      </div>

      {/* Recharts Visualization Container */}
      <div className="h-44 w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          {activeMetricView === 'trends' ? (
            <AreaChart 
              data={chartData} 
              margin={{ top: 12, right: 6, left: -24, bottom: 0 }}
              onClick={(e: any) => {
                if (e?.activePayload?.[0]?.payload) {
                  setSelectedDay(e.activePayload[0].payload as DayMetric);
                }
              }}
            >
              <defs>
                <linearGradient id="engagementGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="day" 
                stroke="#71717a" 
                fontSize={10} 
                tickLine={false} 
                axisLine={{ stroke: '#3f3f46' }}
              />
              <YAxis 
                stroke="#71717a" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => `${(val / 1000).toFixed(1)}k`}
              />
              <Tooltip 
                content={<CustomTooltip activeMetricView={activeMetricView} />} 
              />
              {/* Reference line for baseline average */}
              <ReferenceLine 
                y={averageInteractions} 
                stroke="#6366f1" 
                strokeDasharray="3 3" 
                strokeOpacity={0.7}
              />
              <Area 
                type="monotone" 
                dataKey="totalInteractions" 
                stroke="#c084fc" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#engagementGradient)" 
                activeDot={{ r: 5, fill: '#f43f5e', stroke: '#fff', strokeWidth: 1.5 }}
              />
            </AreaChart>
          ) : activeMetricView === 'spikes' ? (
            <BarChart 
              data={chartData} 
              margin={{ top: 12, right: 6, left: -24, bottom: 0 }}
              onClick={(e: any) => {
                if (e?.activePayload?.[0]?.payload) {
                  setSelectedDay(e.activePayload[0].payload as DayMetric);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="day" 
                stroke="#71717a" 
                fontSize={10} 
                tickLine={false} 
                axisLine={{ stroke: '#3f3f46' }}
              />
              <YAxis 
                stroke="#71717a" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => `${(val / 1000).toFixed(1)}k`}
              />
              <Tooltip 
                content={<CustomTooltip activeMetricView={activeMetricView} />} 
              />
              {/* Spike Threshold Reference Line */}
              <ReferenceLine 
                y={spikeThreshold} 
                stroke="#f59e0b" 
                strokeDasharray="4 2" 
                strokeWidth={1.5}
                label={{ 
                  value: 'Spike Threshold', 
                  fill: '#f59e0b', 
                  fontSize: 8, 
                  position: 'insideTopRight' 
                }} 
              />
              <Bar 
                dataKey="totalInteractions" 
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={
                      entry.isSpike 
                        ? 'url(#spikeBarGradient)' 
                        : entry.day === 'Today' 
                        ? '#818cf8' 
                        : '#3f3f46'
                    }
                  />
                ))}
              </Bar>
              <defs>
                <linearGradient id="spikeBarGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>
              </defs>
            </BarChart>
          ) : (
            <BarChart 
              data={chartData} 
              margin={{ top: 12, right: 6, left: -24, bottom: 0 }}
              onClick={(e: any) => {
                if (e?.activePayload?.[0]?.payload) {
                  setSelectedDay(e.activePayload[0].payload as DayMetric);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <XAxis 
                dataKey="day" 
                stroke="#71717a" 
                fontSize={10} 
                tickLine={false} 
                axisLine={{ stroke: '#3f3f46' }}
              />
              <YAxis 
                stroke="#71717a" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => `${(val / 1000).toFixed(1)}k`}
              />
              <Tooltip 
                content={<CustomTooltip activeMetricView={activeMetricView} />} 
              />
              {/* Stacked breakdown: Likes, Comments, Messages */}
              <Bar dataKey="likes" stackId="a" fill="#a855f7" radius={[0, 0, 0, 0]} />
              <Bar dataKey="comments" stackId="a" fill="#06b6d4" radius={[0, 0, 0, 0]} />
              <Bar dataKey="messages" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Legend & Metric Indicator */}
      <div className="flex items-center justify-between text-[10px] text-zinc-400 pt-1 border-t border-zinc-800/60">
        <div className="flex items-center gap-3">
          {activeMetricView === 'breakdown' ? (
            <>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block" /> Likes
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" /> Comments
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> DMs/Chats
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-400 inline-block" /> Interactions
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-0.5 bg-amber-400 inline-block" /> Spike &gt;135%
              </span>
            </>
          )}
        </div>
        <span className="text-[10px] text-zinc-500 font-mono">
          Click bar to inspect
        </span>
      </div>

      {/* Dynamic Spike & Day Intelligence Card */}
      {activeDayToShow && (
        <div className={`p-2.5 rounded-xl border text-xs transition-all ${
          activeDayToShow.isSpike 
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' 
            : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300'
        }`}>
          <div className="flex items-center justify-between font-medium">
            <span className="flex items-center gap-1.5 font-bold">
              {activeDayToShow.isSpike ? (
                <>
                  <Flame className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                  <span className="text-amber-300">Activity Spike Detected</span>
                </>
              ) : (
                <>
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{activeDayToShow.day} · {activeDayToShow.fullDate}</span>
                </>
              )}
            </span>
            <span className="font-mono text-[11px] font-bold">
              {activeDayToShow.totalInteractions.toLocaleString()} events
            </span>
          </div>

          {activeDayToShow.isSpike && activeDayToShow.spikeReason ? (
            <p className="text-[11px] text-amber-300/90 mt-1 leading-snug">
              ⚡ <span className="font-semibold">+{activeDayToShow.spikeFactor}% surge:</span> {activeDayToShow.spikeReason}
            </p>
          ) : (
            <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-1">
              <span>Likes: {activeDayToShow.likes.toLocaleString()}</span>
              <span>Comments: {activeDayToShow.comments.toLocaleString()}</span>
              <span>DMs: {activeDayToShow.messages.toLocaleString()}</span>
            </div>
          )}
        </div>
      )}

      {/* Spikes Summary Insight Pill */}
      <div className="flex items-center gap-2 p-2 rounded-xl bg-purple-500/5 border border-purple-500/20 text-[11px] text-purple-300">
        <Info className="w-3.5 h-3.5 text-purple-400 shrink-0" />
        <span className="leading-tight">
          2 major spikes detected this week (Sat & Tue peak surge). Community activity is pacing <strong>+23%</strong> above baseline.
        </span>
      </div>

    </div>
  );
};

// Custom Rich Dark Tooltip for Recharts
interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  activeMetricView: 'trends' | 'spikes' | 'breakdown';
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, activeMetricView }) => {
  if (!active || !payload || !payload.length) return null;

  const data: DayMetric = payload[0].payload;

  return (
    <div className="p-2.5 rounded-xl bg-zinc-900/95 backdrop-blur-md border border-zinc-700/80 shadow-2xl text-xs space-y-1.5 min-w-[170px] z-50">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-1">
        <div className="font-bold text-zinc-100 flex items-center gap-1.5">
          <span>{data.day}</span>
          <span className="text-[10px] font-normal text-zinc-400 font-mono">({data.fullDate})</span>
        </div>
        {data.isSpike && (
          <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold flex items-center gap-0.5 border border-amber-500/30">
            <Zap className="w-2.5 h-2.5 fill-amber-400" />
            <span>Spike</span>
          </span>
        )}
      </div>

      <div className="space-y-1 pt-0.5">
        <div className="flex items-center justify-between text-zinc-200">
          <span className="text-[11px] text-zinc-400">Total Activity:</span>
          <span className="font-mono font-bold text-purple-300">
            {data.totalInteractions.toLocaleString()}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1 pt-1 border-t border-zinc-800/60 text-[10px]">
          <div>
            <span className="text-zinc-500 block">Likes</span>
            <span className="font-mono text-zinc-300 font-medium">{data.likes}</span>
          </div>
          <div>
            <span className="text-zinc-500 block">Replies</span>
            <span className="font-mono text-zinc-300 font-medium">{data.comments}</span>
          </div>
          <div>
            <span className="text-zinc-500 block">DMs</span>
            <span className="font-mono text-zinc-300 font-medium">{data.messages}</span>
          </div>
        </div>

        {data.isSpike && (
          <div className="pt-1 border-t border-amber-500/20 text-[10px] text-amber-400 font-medium leading-tight">
            +{data.spikeFactor}% vs 7d avg
          </div>
        )}
      </div>
    </div>
  );
};
