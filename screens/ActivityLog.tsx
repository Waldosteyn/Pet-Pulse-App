import React, { useState } from 'react';
import { ActivityEvent } from '../types';

interface ActivityLogProps {
  onBack: () => void;
  events: ActivityEvent[];
}

const typeConfig: Record<string, { icon: string; color: string }> = {
  pet_added: { icon: '\u{1F43E}', color: 'bg-green-100 text-green-700' },
  pet_updated: { icon: '\u{270F}\uFE0F', color: 'bg-blue-100 text-blue-700' },
  pet_deleted: { icon: '\u{1F5D1}\uFE0F', color: 'bg-red-100 text-red-700' },
  alert_triggered: { icon: '\u{1F6A8}', color: 'bg-red-100 text-red-700' },
  alert_resolved: { icon: '\u2705', color: 'bg-green-100 text-green-700' },
  fence_updated: { icon: '\u{1F3E0}', color: 'bg-purple-100 text-purple-700' },
  tracker_paired: { icon: '\u{1F4E1}', color: 'bg-indigo-100 text-indigo-700' },
  tracker_unpaired: { icon: '\u{1F50C}', color: 'bg-gray-100 text-gray-700' },
  settings_changed: { icon: '\u2699\uFE0F', color: 'bg-gray-100 text-gray-600' },
  weight_logged: { icon: '\u2696\uFE0F', color: 'bg-pink-100 text-pink-700' },
  vet_visit: { icon: '\u{1FA7A}', color: 'bg-blue-100 text-blue-700' },
  vaccination: { icon: '\u{1F489}', color: 'bg-green-100 text-green-700' },
};

const PAGE_SIZE = 20;

const fmtTime = (ts: number) => {
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return diffMins + 'm ago';
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return diffHrs + 'h ago';
  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return diffDays + 'd ago';
  return d.toLocaleDateString();
};

const groupByDate = (events: ActivityEvent[]) => {
  const groups: { label: string; events: ActivityEvent[] }[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let currentLabel = '';
  let currentGroup: ActivityEvent[] = [];

  events.forEach(ev => {
    const evDate = new Date(ev.timestamp);
    evDate.setHours(0, 0, 0, 0);
    let label: string;
    if (evDate.getTime() === today.getTime()) label = 'Today';
    else if (evDate.getTime() === yesterday.getTime()) label = 'Yesterday';
    else label = evDate.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

    if (label !== currentLabel) {
      if (currentGroup.length > 0) groups.push({ label: currentLabel, events: currentGroup });
      currentLabel = label;
      currentGroup = [ev];
    } else {
      currentGroup.push(ev);
    }
  });
  if (currentGroup.length > 0) groups.push({ label: currentLabel, events: currentGroup });
  return groups;
};

const ActivityLog: React.FC<ActivityLogProps> = ({ onBack, events }) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [filter, setFilter] = useState<string>('all');

  const filteredEvents = filter === 'all' ? events : events.filter(e => e.type === filter);
  const visibleEvents = filteredEvents.slice(0, visibleCount);
  const groups = groupByDate(visibleEvents);
  const hasMore = visibleCount < filteredEvents.length;

  const uniqueTypes = Array.from(new Set(events.map(e => e.type)));

  return (
    <div className="flex-1 flex flex-col bg-white">
      <header className="p-4 border-b flex items-center">
        <button onClick={onBack} className="p-2 text-gray-600">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-xl font-bold ml-2">Activity Log</h2>
        <span className="ml-auto text-xs text-gray-400 font-bold">{events.length} events</span>
      </header>

      {uniqueTypes.length > 1 && (
        <div className="p-3 border-b flex space-x-2 overflow-x-auto">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === 'all' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}
          >
            All
          </button>
          {uniqueTypes.map(type => {
            const cfg = typeConfig[type] || { icon: '\u{1F4CB}', color: 'bg-gray-100 text-gray-600' };
            return (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap ${filter === type ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}
              >
                {cfg.icon} {type.replace(/_/g, ' ')}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {groups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <span className="text-4xl mb-3">{'\u{1F4CB}'}</span>
            <p className="font-bold">No activity yet</p>
            <p className="text-sm">Events will appear here as you use the app.</p>
          </div>
        )}

        {groups.map(group => (
          <div key={group.label}>
            <div className="sticky top-0 bg-gray-50 px-6 py-2 border-b">
              <span className="text-xs font-bold text-gray-400 uppercase">{group.label}</span>
            </div>
            {group.events.map(ev => {
              const cfg = typeConfig[ev.type] || { icon: '\u{1F4CB}', color: 'bg-gray-100 text-gray-600' };
              return (
                <div key={ev.id} className="px-6 py-3 border-b border-gray-50 flex items-start space-x-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0 ${cfg.color}`}>
                    {cfg.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 font-medium">{ev.message}</p>
                    {ev.petName && <p className="text-xs text-gray-400 mt-0.5">{ev.petName}</p>}
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">{fmtTime(ev.timestamp)}</span>
                </div>
              );
            })}
          </div>
        ))}

        {hasMore && (
          <button
            onClick={() => setVisibleCount(prev => prev + PAGE_SIZE)}
            className="w-full py-4 text-orange-500 font-bold text-sm"
          >
            Load more
          </button>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;
