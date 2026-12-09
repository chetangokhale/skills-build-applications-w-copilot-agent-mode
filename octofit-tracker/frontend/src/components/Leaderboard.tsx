import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<{ teamName: string; totalPoints: number; rank: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: typeof leaderboard }>('/api/leaderboard')
      .then((data) => setLeaderboard(data.leaderboard))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals." loading={loading} error={error}>
      {leaderboard.length === 0 ? <p>No leaderboard rankings are available.</p> : (
        <ol className="list-group list-group-numbered">{leaderboard.map((entry) => (
          <li className="list-group-item" key={entry.teamName}>{entry.teamName}: {entry.totalPoints} points</li>
        ))}</ol>
      )}
    </CapabilityCard>
  );
}
