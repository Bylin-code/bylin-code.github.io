// Examples: npm run tracking-link -- linkedin profile
//           npm run tracking-link -- acme application mech-engineer
const [source, medium = 'application', campaign = 'portfolio'] = process.argv.slice(2);
if (!source) {
  console.error('Usage: npm run tracking-link -- <source> [medium] [campaign]');
  process.exitCode = 1;
} else {
  const url = new URL('https://bradylin.com/');
  for (const [key, value] of Object.entries({ source, medium, campaign })) {
    url.searchParams.set(`utm_${key}`, value);
  }
  console.log(url.href);
}
