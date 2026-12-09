import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Activities() {
  const [activities, setActivities] = useState<{ type: string; minutes: number; points: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ activities: typeof activities }>('/api/activities')
      .then((data) => setActivities(data.activities))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points." loading={loading} error={error}>
      {activities.length === 0 ? <p>No activities have been recorded.</p> : (
        <ul className="list-group">{activities.map((activity, index) => (
          <li className="list-group-item" key={index}>{activity.type} - {activity.minutes} minutes ({activity.points} points)</li>
        ))}</ul>
      )}
    </CapabilityCard>
  );
}
