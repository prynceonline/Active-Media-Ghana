import { readFileSync } from "node:fs";

const files = {
  compose: readFileSync("deploy/media-edge/compose.yaml", "utf8"),
  caddy: readFileSync("deploy/media-edge/Caddyfile", "utf8"),
  readme: readFileSync("deploy/media-edge/README.md", "utf8"),
  env: readFileSync("deploy/media-edge/.env.example", "utf8"),
};
const checks = [
  ["single gateway owns public web ports", (files.compose.match(/"80:80\/tcp"/g) || []).length === 1 && (files.compose.match(/"443:443\/tcp"/g) || []).length === 1],
  ["named shared network", /name: media-edge/.test(files.compose)],
  ["three explicit HTTPS virtual hosts", ["OWNCAST_DOMAIN","PEERTUBE_DOMAIN","AZURACAST_DOMAIN"].every(k => files.caddy.includes(k))],
  ["three internal upstreams", ["OWNCAST_UPSTREAM","PEERTUBE_UPSTREAM","AZURACAST_UPSTREAM"].every(k => files.caddy.includes(k))],
  ["no database service exposed by gateway", !/5432:|6379:|9000:/.test(files.compose)],
  ["deployment limitations documented", /Gateway source package only/.test(files.readme) && /RTMP/.test(files.readme)],
  ["environment example includes all domains", ["OWNCAST_DOMAIN=","PEERTUBE_DOMAIN=","AZURACAST_DOMAIN="].every(k => files.env.includes(k))],
];
for (const [name, ok] of checks) console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
if (checks.some(([, ok]) => !ok)) process.exit(1);
