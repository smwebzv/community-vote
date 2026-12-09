import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import pg from "pg";

/**
 * The whole path a member takes from the email: open the personal link, pick an
 * option, cast the ballot. It runs a real browser against the real frontend,
 * the real API and a real Postgres, then looks inside the database.
 */
const db = () => new pg.Client({ connectionString: process.env.E2E_DATABASE_URL });

async function query<T>(sql: string): Promise<T[]> {
  const client = db();
  await client.connect();
  try {
    return (await client.query(sql)).rows as T[];
  } finally {
    await client.end();
  }
}

let token = "";

test.beforeEach(() => {
  token = execFileSync("node", ["e2e/seed.mjs"], {
    encoding: "utf8",
    env: process.env,
  }).trim();
});

test("a member votes with the link from the email", async ({ page }) => {
  await page.goto(`/v/${token}`);

  await expect(page.getByRole("heading", { name: "Install cameras?" })).toBeVisible();
  await expect(page.getByText("Building A")).toBeVisible();

  await page.getByRole("radio", { name: /Yes, install them/ }).click();
  await page.getByRole("button", { name: /cast/i }).click();

  // The ballot is sealed, and the link now says so.
  await expect(page.getByText(/thank|recorded/i).first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio")).toHaveCount(0);

  // In the database: exactly one receipt and one ballot...
  expect(await query(`SELECT 1 FROM "VoteReceipt"`)).toHaveLength(1);
  const ballots = await query<{ candidateId: string }>(`SELECT * FROM "Vote"`);
  expect(ballots).toHaveLength(1);
  expect(ballots[0].candidateId).toBe("yes");
  // ...and the ballot names nobody.
  expect(Object.keys(ballots[0]).sort()).toEqual([
    "candidateId",
    "electionId",
    "id",
    "questionId",
  ]);
});

test("the link works once only", async ({ page, request }) => {
  await page.goto(`/v/${token}`);
  await page.getByRole("radio", { name: /No, leave it/ }).click();
  await page.getByRole("button", { name: /cast/i }).click();
  await expect(page.getByText(/thank|recorded/i).first()).toBeVisible();

  const api = process.env.NEXT_PUBLIC_API_URL!;
  const again = await request.post(`${api}/vote-invites/${token}/vote`, {
    data: { candidateId: "yes" },
  });
  expect(again.status()).toBe(409);

  expect(await query(`SELECT 1 FROM "Vote"`)).toHaveLength(1);
});

test("a made-up link shows an invalid state, not a ballot", async ({ page }) => {
  await page.goto("/v/not-a-real-token");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(page.getByRole("heading").first()).toBeVisible();
});
