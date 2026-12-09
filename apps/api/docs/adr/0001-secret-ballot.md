# ADR 0001: Secret ballot by splitting receipt and ballot

Status: accepted

## Context

The site promises members that their vote is secret. The first design stored one
row per vote with the voter, the candidate and a timestamp. The API hid the voter,
but the database held it, so anyone with database access, a backup or a buggy query
could see who voted for what.

## Decision

Split the vote in two tables that nothing joins:

- `VoteReceipt(voterId, electionId)` says **that** a member voted. It drives "has
  voted", turnout, reminders and the one-vote rule (`unique(voterId, electionId)`).
- `Vote(electionId, questionId, candidateId)` says **what** was chosen. It has no
  voter and no timestamp; its id is a random UUID.

Both are written in one transaction, so a vote is never half-recorded.

## The leak that remained, and the fix

Writing both in one transaction gives the rows the same hidden Postgres column,
`xmin` (the transaction id). `SELECT ... FROM "VoteReceipt" r JOIN "Vote" v ON
v.xmin = r.xmin` returned who voted for what. `test/integration/ballot.int-spec.ts`
proves this on a real database ("proves the leak exists before a scrub").

`scrubBallots` closes it: in a separate transaction it deletes an election's
ballots and re-inserts the same choices in random order. The new rows carry the
scrub's `xmin`, which matches no receipt. It runs every 10 minutes, when an
election closes, and the tally never changes.

## Consequences

- The app cannot show a member their own choice afterwards. This is the cost of
  a genuinely secret ballot.
- Between a vote and the next scrub (at most 10 minutes) the link exists. Someone
  with live database access in that window could still join on `xmin`.
- Dead row versions keep the old `xmin` until `VACUUM` removes them. Autovacuum
  does this routinely; backups taken in between can contain them.
- Old backups from before the split still hold `voterId` on `Vote`. Delete them.
- Results, turnout and reminders are unaffected. Deleting an account removes the
  receipt but leaves the ballot, so results never change.

## Not claimed

This protects against casual and accidental disclosure and against reading the
tables. It is not a defence against an attacker who controls the database server
and watches it in real time. If the community requires that, an end-to-end
verifiable voting scheme is a different project.
