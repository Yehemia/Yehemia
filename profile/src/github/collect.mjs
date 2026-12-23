// Collects a normalized stats snapshot from the GitHub GraphQL API.
import { graphql } from "./client.mjs";
import { USER_META, CONTRIB_YEAR, CONTRIB_RECENT, REPOS_PAGE, REPO_META } from "./queries.mjs";

const iso = (d) => d.toISOString();
const DAY_MS = 86400000;

// Non-overlapping UTC-day windows (max 365 inclusive days each) so all-time sums never double count.
export function yearWindows(createdAt, now) {
  const startUTC = Date.UTC(createdAt.getUTCFullYear(), createdAt.getUTCMonth(), createdAt.getUTCDate());
  const todayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const windows = [];
  for (let day = startUTC; day <= todayUTC; day += 365 * DAY_MS) {
    const endDay = Math.min(day + 364 * DAY_MS, todayUTC);
    const to = new Date(Math.min(endDay + DAY_MS - 1, now.getTime()));
    windows.push({ from: new Date(day), to });
  }
  return windows;
}

export async function collect(profile) {
  const login = profile.handle;
  const meta = (await graphql(USER_META, { login })).user;
  const createdAt = new Date(meta.createdAt);
  const now = new Date();

  // --- all-time: disjoint UTC-day windows (never mixed with the re-anchored recent heatmap query)
  const allTime = {
    contributions: 0, commits: 0, prs: 0, issues: 0, reviews: 0, restricted: 0,
  };
  const allDays = new Map();
  for (const { from, to } of yearWindows(createdAt, now)) {
    const cc = (await graphql(CONTRIB_YEAR, { login, from: iso(from), to: iso(to) })).user.contributionsCollection;
    for (const d of cc.contributionCalendar.weeks.flatMap((w) => w.contributionDays)) {
      allDays.set(d.date, Math.max(allDays.get(d.date) || 0, d.contributionCount));
    }
    allTime.commits += cc.totalCommitContributions;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
  }
  allTime.contributions = [...allDays.values()].reduce((a, c) => a + c, 0);
  // restricted (private) contributions count toward commits-ish activity; keep separate too
  allTime.commits += allTime.restricted;

  // --- recent: separate 1-year window anchored to (now - 365 days) for heatmap & commit-weighted languages
  const recentFrom = new Date(now.getTime() - 365 * DAY_MS);
  const recentCC = (await graphql(CONTRIB_RECENT, { login, from: iso(recentFrom), to: iso(now) })).user.contributionsCollection;

  // --- repositories: paginate all owned repos
  let cursor = null, repoNodes = [], repoTotal = 0;
  do {
    const page = (await graphql(REPOS_PAGE, { login, cursor })).user.repositories;
    repoTotal = page.totalCount;
    repoNodes = repoNodes.concat(page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  const publicRepos = repoNodes.filter((r) => !r.isPrivate);
  const repos = {
    total: repoTotal,
    public: publicRepos.length,
    private: repoTotal - publicRepos.length,
    stars: publicRepos.reduce((a, r) => a + r.stargazerCount, 0),
    forks: publicRepos.reduce((a, r) => a + r.forkCount, 0),
    // language sizes across public non-fork repos (fallback weighting)
    publicLanguages: publicRepos
      .filter((r) => !r.isFork)
      .map((r) => ({ weight: 1, edges: r.languages.edges })),
  };

  // --- recently shipped: own non-fork PUBLIC repos by pushedAt, minus excluded/featured
  let recentRepos = [];
  const auto = profile.projects_auto;
  if (auto?.enabled) {
    const featured = new Set((profile.projects || []).flatMap((p) => [p.repo, ...(p.extra_repos || [])]).map((r) => r?.split("/")[1]).filter(Boolean));
    const excluded = new Set(auto.exclude || []);
    recentRepos = publicRepos
      .filter((r) => !r.isFork && !featured.has(r.name) && !excluded.has(r.name))
      .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))
      .slice(0, auto.total || 6)
      .map((r) => ({ name: r.name, url: r.url, description: r.description || null, language: r.primaryLanguage?.name || null, homepage: r.homepageUrl || null, stars: r.stargazerCount, pushedAt: r.pushedAt?.slice(0, 10) || null }));
  }
  // latest pushed public non-fork repo, featured or not (for the "Now" card)
  const latest = publicRepos.filter((r) => !r.isFork && !(auto?.exclude || []).includes(r.name))
    .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))[0];
  const latestRepo = latest ? { name: latest.name, url: latest.url, description: latest.description || null, pushedAt: latest.pushedAt?.slice(0, 10) } : null;

  // --- recent (last-year) numbers + calendar + commit-weighted languages
  const cal = recentCC.contributionCalendar;
  const recent = {
    contributions: cal.totalContributions,
    commits: recentCC.totalCommitContributions + recentCC.restrictedContributionsCount,
    prs: recentCC.totalPullRequestContributions,
    issues: recentCC.totalIssueContributions,
    reviews: recentCC.totalPullRequestReviewContributions,
    restricted: recentCC.restrictedContributionsCount,
    days: cal.weeks.flatMap((w) => w.contributionDays),
    languageWeights: (recentCC.commitContributionsByRepository || []).map((r) => ({
      weight: r.contributions.totalCount,
      edges: r.repository.languages.edges, // language names only; repo names never stored
    })),
  };

  // --- live meta for featured projects with repo slugs
  const projects = {};
  for (const p of profile.projects || []) {
    if (!p.repo) continue;
    const [owner, name] = p.repo.split("/");
    try {
      const r = (await graphql(REPO_META, { owner, name })).repository;
      if (r) projects[p.repo] = {
        stars: r.stargazerCount, forks: r.forkCount,
        language: r.primaryLanguage?.name || null, pushedAt: r.pushedAt,
      };
    } catch (err) {
      console.error(`repo meta failed for ${p.repo}: ${err.message}`);
    }
  }

  return {
    login,
    latestRepo,
    createdAt: meta.createdAt,
    followers: meta.followers.totalCount,
    following: meta.following.totalCount,
    allTime,
    recent,
    repos,
    recentRepos,
    projects,
  };
}
