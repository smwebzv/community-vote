# ADR 0003: Audit log and data-subject rights

Status: accepted

## Audit log

Admin actions (election created/updated/closed, member approved/rejected,
invites sent) are written to `AuditLog`. A database trigger rejects `UPDATE`, so
rows cannot be edited. It never records ballots. `actorId` is a plain string, not
a foreign key, so deleting an account keeps the history (shown as "Deleted
account"). A failure to write the log never blocks the action itself.

## Data rights (GDPR)

- `GET /privacy/export`: everything held about the person. It says they voted and
  when, never what they chose, because the app does not know.
- `POST /privacy/delete-account`: removes the receipt, memberships, profile and the
  Supabase login. It keeps anonymous ballots (results never change), the audit log
  and Paddle's records (tax law). It is refused while a subscription is billing or
  if the person is the only admin of a community that still has members.

## Not done

A written retention policy, a privacy-policy update and a data-processing
agreement with Supabase, Paddle and the mail provider are legal work, not code.
