import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  const input = _input as { userId?: unknown; teamId?: unknown; type?: unknown; minutes?: unknown };
  const userId = typeof input?.userId === 'string' ? input.userId : '';
  const teamId = typeof input?.teamId === 'string' ? input.teamId : '';
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError('Valid userId and teamId are required', 400);
  }
  if (typeof input.type !== 'string' || !input.type.trim()) throw httpError('Activity type is required', 400);
  if (typeof input.minutes !== 'number' || !Number.isFinite(input.minutes) || input.minutes <= 0) {
    throw httpError('Minutes must be a positive number', 400);
  }
  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) throw httpError('User or team not found', 404);
  const activity = await Activity.create({
    user: user._id,
    team: team._id,
    type: input.type.trim(),
    minutes: input.minutes,
    points: input.minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  const input = _input as { name?: unknown; mascot?: unknown; members?: unknown };
  if (typeof input?.name !== 'string' || !input.name.trim()) throw httpError('Team name is required', 400);
  if (typeof input.mascot !== 'string' || !input.mascot.trim()) throw httpError('Team mascot is required', 400);
  const memberIds = Array.isArray(input.members)
    ? input.members.filter((id): id is string => typeof id === 'string' && mongoose.isValidObjectId(id))
    : [];
  const team = await Team.create({ name: input.name.trim(), mascot: input.mascot.trim(), members: memberIds });
  return team.toObject();
}

export async function getLeaderboard() {
  const activities = await Activity.find().lean();
  const totals = new Map<string, number>();
  for (const activity of activities) {
    const teamId = activity.team.toString();
    totals.set(teamId, (totals.get(teamId) ?? 0) + activity.points);
  }
  const teams = await Team.find({ _id: { $in: [...totals.keys()] } }).lean();
  return teams
    .map((team) => ({ teamName: team.name, totalPoints: totals.get(team._id.toString()) ?? 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw httpError('User not found', 404);
  const recent = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityType = recent[0]?.type?.toLowerCase();
  let focus = user.fitnessGoal;
  if (activityType === 'run' || activityType === 'walk' || activityType === 'cycle') focus = 'endurance';
  if (activityType === 'strength') focus = 'strength';
  const workout = await Workout.findOne({ focus }).lean();
  if (!workout) return [];
  const reason = activityType
    ? `Based on your recent ${activityType} activity and ${focus} goal`
    : `Based on your ${focus} fitness goal`;
  return [{ ...workout, reason }];
}

export { User };
