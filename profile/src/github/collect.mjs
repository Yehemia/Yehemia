// Collects a normalized stats snapshot from the GitHub GraphQL API.
import { graphql } from "./client.mjs";
import { USER_META, CONTRIB_YEAR, CONTRIB_RECENT, REPOS_PAGE, REPO_META } from "./queries.mjs";

const iso = (d) => d.toISOString();

export async function collect(profile) {
  const login = profile.handle;
  const meta = (await graphql(USER_META, { login })).user;
  const createdAt = new Date(meta.createdAt);
  const now = new Date();

  // --- all-time: one contributionsCollection per year since account creation (1-year API cap)
  const allTime = {
    contributions: 0, commits: 0, prs: 0, issues: 0, reviews: 0, restricted: 0,
  };
  let recentCC = null;
  for (let from = new Date(createdAt); from < now; ) {
    const to = new Date(Math.min(from.getTime() + 365 * 86400000, now.getTime()));
    const isLast = to.getTime() >= now.getTime();
    const q = isLast ? CONTRIB_RECENT : CONTRIB_YEAR;
    // Last window: anchor to exactly (now - 1 year) so heatmap covers the full last year.
    const f = isLast ? new Date(now.getTime() - 365 * 86400000) : from;
    const cc = (await graphql(q, { login, from: iso(f), to: iso(to) })).user.contributionsCollection;
    if (isLast) {
      recentCC = cc;
      // avoid double counting the overlap between the previous window and the re-anchored last one
      const overlapDays = cc.contributionCalendar.weeks
        .flatMap((w) => w.contributionDays)
        .filter((d) => new Date(d.date + "T00:00:00Z") < from);
      allTime.contributions -= overlapDays.reduce((a, d) => a + d.contributionCount, 0);
    }
    allTime.contributions += cc.contributionCalendar.totalContributions;
    allTime.commits += cc.totalCommitContributions;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
    from = to;
  }
  // restricted (private) contributions count toward commits-ish activity; keep separate too
  allTime.commits += allTime.restricted;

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
