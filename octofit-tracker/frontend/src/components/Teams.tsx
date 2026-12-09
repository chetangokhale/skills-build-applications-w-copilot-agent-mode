import { useEffect, useState } from 'react';
import { CapabilityCard } from './CapabilityCard.js';
import { getJson } from '../api/client.js';

export default function Teams() {
  const [teams, setTeams] = useState<{ name: string; members: string[] }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: typeof teams }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard title="Teams" description="Manage teams and members." loading={loading} error={error}>
      {teams.length === 0 ? <p>No teams are available.</p> : (
        <ul className="list-group">{teams.map((team, index) => (
          <li className="list-group-item" key={index}>{team.name}: {team.members.length} members</li>
        ))}</ul>
      )}
    </CapabilityCard>
  );
}
