import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<{ title: string; reason: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: typeof suggestions }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." loading={loading} error={error}>
      {suggestions.length === 0 ? <p>No workout suggestions are available.</p> : (
        <ul className="list-group">{suggestions.map((suggestion, index) => (
          <li className="list-group-item" key={index}>{suggestion.title}: {suggestion.reason}</li>
        ))}</ul>
      )}
    </CapabilityCard>
  );
}
