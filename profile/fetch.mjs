import fs from 'node:fs/promises';
import path from 'node:path';

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('GITHUB_TOKEN is not set; skipping GitHub fetch. The renderer will use clearly labelled sample data.');
  process.exit(0);
}

const config = JSON.parse(await fs.readFile(new URL('./config.json', import.meta.url), 'utf8'));
const username = config.githubUsername;
const query = `query($login:String!){
  user(login:$login){
    name login followers{totalCount} repositories(first:100,ownerAffiliations:OWNER, orderBy:{field:UPDATED_AT,direction:DESC}){
      totalCount nodes{name url description stargazerCount primaryLanguage{name color} languages(first:20,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}
    }
    contributionsCollection{
      totalCommitContributions restrictedContributionsCount
      pullRequestContributions(first:1){totalCount}
      issueContributions(first:1){totalCount}
      contributionCalendar{totalContributions weeks{contributionDays{date contributionCount color}}}
    }
  }
}`;
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-card-generator' },
  body: JSON.stringify({ query, variables: { login: username } })
});
if (!response.ok) throw new Error(`GitHub GraphQL returned ${response.status}: ${await response.text()}`);
const payload = await response.json();
if (payload.errors?.length) throw new Error(payload.errors.map(e => e.message).join('; '));
const user = payload.data.user;
if (!user) throw new Error(`GitHub user not found: ${username}`);
const repos = user.repositories.nodes;
const languages = new Map();
for (const repo of repos) for (const edge of repo.languages.edges) languages.set(edge.node.name, (languages.get(edge.node.name) ?? 0) + edge.size);
const days = user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays);
const active = days.filter(d => d.contributionCount > 0);
let longest = 0, run = 0, longestEnd = null;
for (let i = 0; i < days.length; i++) {
  run = days[i].contributionCount > 0 ? run + 1 : 0;
  if (run > longest) { longest = run; longestEnd = days[i].date; }
}
let current = 0;
for (let i = days.length - 1; i >= 0 && days[i].contributionCount > 0; i--) current++;
const result = {
  fetchedAt: new Date().toISOString(), sample: false,
  profile: { login: user.login, name: user.name, followers: user.followers.totalCount },
  stats: {
    commits: user.contributionsCollection.totalCommitContributions,
    pullRequests: user.contributionsCollection.pullRequestContributions.totalCount,
    issues: user.contributionsCollection.issueContributions.totalCount,
    stars: repos.reduce((n, r) => n + r.stargazerCount, 0),
    repos: user.repositories.totalCount,
    totalContributions: user.contributionsCollection.contributionCalendar.totalContributions,
    currentStreak: current, longestStreak: longest, longestStreakEnd: longestEnd,
    longestStreakStart: longestEnd ? new Date(new Date(`${longestEnd}T00:00:00Z`).getTime() - (longest - 1) * 86400000).toISOString().slice(0,10) : null
  },
  languages: [...languages].map(([name, bytes]) => ({ name, bytes })).sort((a,b) => b.bytes-a.bytes),
  calendar: days,
  repos: repos.map(r => ({ name:r.name, url:r.url, description:r.description, stars:r.stargazerCount, language:r.primaryLanguage?.name ?? 'Other' }))
};
const out = new URL('./data/github.json', import.meta.url);
await fs.mkdir(path.dirname(out.pathname), { recursive: true });
await fs.writeFile(out, JSON.stringify(result, null, 2));
console.log(`Saved public GitHub data for @${username} to profile/data/github.json`);
