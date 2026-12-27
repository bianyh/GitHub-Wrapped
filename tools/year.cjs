// Annual reports use the user's existing GitHub CLI authentication.
// Only public repository metadata and aggregate calendar counts are selected.
const { execFileSync } = require("node:child_process");
const Report = require("../report.js");
const query = `query Year($login:String!, $from:DateTime!, $to:DateTime!, $after:String, $first:Boolean!) {
 user(login:$login) {
  login
  contributionsCollection(from:$from, to:$to) @include(if:$first) {
   totalCommitContributions
   totalIssueContributions
   totalPullRequestContributions
   totalPullRequestReviewContributions
   contributionCalendar { weeks { contributionDays { date contributionCount } } }
  }
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:[OWNER],after:$after,orderBy:{field:UPDATED_AT,direction:DESC}) {
   nodes { name isFork forkCount stargazerCount primaryLanguage { name } createdAt }
   pageInfo { hasNextPage endCursor }
  }
 }
}`;
function collect(
  input,
  calendarYear,
  request = (json) =>
    JSON.parse(
      execFileSync("gh", ["api", "graphql", "--input", "-"], {
        input: JSON.stringify(json),
        encoding: "utf8",
        maxBuffer: 4e6,
      }),
    ),
) {
  const login = Report.handle(input),
    year = Number(calendarYear);
  if (
    !Number.isInteger(year) ||
    year < 2008 ||
    year > new Date().getUTCFullYear()
  )
    throw Error("Select a year from 2008 to the current year.");
  const snapshot = { login, repos: [] };
  let after = null;
  for (let page = 0; page < 30; page++) {
    const variables = {
      login,
      from: year + "-01-01T00:00:00Z",
      to: year + "-12-31T23:59:59Z",
      first: page === 0,
      after,
    };
    const response = request({ query, variables });
    const user = response.data?.user;
    if (response.errors?.length || !user)
      throw Error("GitHub did not return the requested profile.");
    if (!page) {
      const c = user.contributionsCollection;
      snapshot.login = user.login;
      snapshot.calendar = {
        year,
        commits: c.totalCommitContributions,
        issues: c.totalIssueContributions,
        prs: c.totalPullRequestContributions,
        reviews: c.totalPullRequestReviewContributions,
        days: c.contributionCalendar.weeks.flatMap((w) => w.contributionDays),
      };
    }
    snapshot.repos.push(...user.repositories.nodes);
    snapshot.truncated = user.repositories.pageInfo.hasNextPage;
    if (!snapshot.truncated) break;
    after = user.repositories.pageInfo.endCursor;
  }
  return Report.normalize(snapshot);
}
if (require.main === module) {
  try {
    if (!process.argv[2])
      throw Error("Usage: node tools/year.cjs USER YEAR > wrap.json");
    process.stdout.write(
      JSON.stringify(collect(process.argv[2], process.argv[3])) + "\n",
    );
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
module.exports = { collect };
