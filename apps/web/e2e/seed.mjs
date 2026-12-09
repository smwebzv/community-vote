/**
 * Seeds the test database with one open election and one personal vote link,
 * the same way the API does (random token, only its SHA-256 stored).
 * Usage: node e2e/seed.mjs   (needs E2E_DATABASE_URL; prints the token)
 */
import { createHash, randomBytes } from "node:crypto";
import pg from "pg";

const url = process.env.E2E_DATABASE_URL;
if (!url) throw new Error("E2E_DATABASE_URL is required");

const token = randomBytes(32).toString("base64url");
const tokenHash = createHash("sha256").update(token).digest("hex");
const day = 86_400_000;

const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(
  'TRUNCATE "AuditLog","Vote","VoteReceipt","VoteInvite","Candidate","Question","Election","CommunityMembers","Community","Subscription","User" CASCADE',
);
await client.query(`
  INSERT INTO "User"(id,name,email) VALUES ('m1','Ana Test','ana@example.com');
  INSERT INTO "Community"(id,title) VALUES ('c1','Building A');
  INSERT INTO "CommunityMembers"(id,"memberId","communityId","memberRole","memberStatus")
    VALUES ('cm1','m1','c1','VOTER','APPROVED');
`);
await client.query(
  `INSERT INTO "Election"(id,title,status,"communityId","startDate","endDate")
   VALUES ('e1','Install cameras?','LIVE','c1',$1,$2)`,
  [new Date(Date.now() - day), new Date(Date.now() + day)],
);
await client.query(`
  INSERT INTO "Question"(id,"electionId",title) VALUES ('q1','e1','Install cameras?');
  INSERT INTO "Candidate"(id,"electionId","questionId",name,"displayOrder")
    VALUES ('yes','e1','q1','Yes, install them',0),('no','e1','q1','No, leave it',1);
`);
await client.query(
  `INSERT INTO "VoteInvite"(id,"tokenHash","electionId","memberId","expiresAt")
   VALUES ('i1',$1,'e1','m1',$2)`,
  [tokenHash, new Date(Date.now() + day)],
);
await client.end();
console.log(token);
