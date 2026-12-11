/**
 * HTML email templates. Email clients are stuck in 2004, so everything is
 * table based with inline styles. The logo is the app icon (PNG, never SVG).
 * Clients may block remote images, so the tile behind it keeps a tick as
 * fallback.
 *
 * Same look as the web app ("cream & wine"): a warm cream ground, and the
 * message on a ballot ticket, its label on the stub above a dashed
 * perforation, wine for the button and links. Colours as in apps/web
 * app/globals.css.
 */

import { getAppUrl } from './app-url';
import { mailCopy, parseMailLocale, type MailLocale } from './mail-copy';

const INK = '#302420';
/** The page ground. */
const GROUND = '#fef3e7';
/** The ticket's stub, and light fills inside the card. */
const STUB = '#fff8f0';
const ACCENT = '#871c2a';
/** The step numbers' discs: a wine tint (wine on it 7.7:1). */
const SOFT_ACCENT = '#f7e4e1';
const LINE = '#f2e3d2';
/** The perforation and the dashed edges of ballot boxes. */
const PERF = '#e2cdb8';
/** Secondary text: 6.6:1 on white, 6:1 on the ground. */
const MUTED = '#6b5a52';
/** Text on the wine button. */
const ON_ACCENT = '#fef3e7';
/** The logo's tick, shown on the wine tile when images are blocked. */
const TICK = '#f8bb83';
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "'SFMono-Regular',Menlo,Consolas,monospace";

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

type LayoutOptions = {
  /** Grey text shown next to the subject in the inbox list. */
  preheader: string;
  eyebrow: string;
  title: string;
  /** Already-escaped HTML. */
  body: string;
  cta?: { label: string; url: string };
  footer: string;
  lang?: MailLocale;
};

function layout(o: LayoutOptions): string {
  const cta = o.cta
    ? `
      <tr><td style="padding:8px 0 4px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="border-radius:10px;background:${ACCENT}">
            <a href="${escapeHtml(o.cta.url)}" target="_blank"
               style="display:inline-block;padding:14px 28px;font:600 15px ${SANS};color:${ON_ACCENT};text-decoration:none;border-radius:10px">
              ${escapeHtml(o.cta.label)}
            </a>
          </td>
        </tr></table>
      </td></tr>`
    : '';

  return `<!doctype html>
<html lang="${o.lang ?? 'en'}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(o.eyebrow)}</title>
</head>
<body style="margin:0;padding:0;background:${GROUND};-webkit-text-size-adjust:100%">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">
    ${escapeHtml(o.preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${GROUND}">
    <tr><td align="center" style="padding:32px 16px">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px">

        <!-- brand -->
        <tr><td style="padding:0 4px 18px">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td width="36" height="36" align="center" valign="middle"
                style="width:36px;height:36px;background:${ACCENT};border-radius:10px;font:700 20px/36px ${SANS};color:${TICK}">
              <!-- Real logo; if images are blocked the wine tile and tick still show. -->
              <img src="${getAppUrl()}/icon-192.png" width="36" height="36" alt="&#10003;"
                   style="display:block;width:36px;height:36px;border:0;border-radius:10px;font:700 20px/36px ${SANS};color:${TICK};text-align:center">
            </td>
            <td style="padding-left:10px;font:600 19px ${SERIF};color:${INK}">Community Vote</td>
          </tr></table>
        </td></tr>

        <!-- ticket: the label on the stub, a perforation, then the message -->
        <tr><td style="background:${STUB};border:1px solid ${LINE};border-bottom:0;border-radius:14px 14px 0 0;padding:16px 32px;font:600 11px ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${INK}">
          ${escapeHtml(o.eyebrow)}
        </td></tr>
        <tr><td style="background:#ffffff;border:1px solid ${LINE};border-top:2px dashed ${PERF};border-radius:0 0 14px 14px;padding:30px 32px 32px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="font:600 27px/1.2 ${SERIF};color:${INK};padding-bottom:14px">
              ${o.title}
            </td></tr>
            <tr><td style="font:400 15px/1.65 ${SANS};color:${MUTED};padding-bottom:20px">
              ${o.body}
            </td></tr>
            ${cta}
          </table>
        </td></tr>

        <!-- footer -->
        <tr><td style="padding:20px 8px 0;font:400 12px/1.6 ${SANS};color:${MUTED};text-align:center">
          ${o.footer}
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

/** Ballot-style box that highlights one value (community name). */
const highlightBox = (label: string, value: string) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 0">
    <tr><td style="border:1.5px dashed ${PERF};border-radius:14px;background:${STUB};padding:16px 20px">
      <div style="font:600 10px ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${MUTED};padding-bottom:4px">${escapeHtml(label)}</div>
      <div style="font:600 22px ${SERIF};color:${INK}">${escapeHtml(value)}</div>
    </td></tr>
  </table>`;

const step = (n: number, text: string) => `
  <tr>
    <td width="28" valign="top" style="padding:0 0 10px">
      <div style="width:22px;height:22px;border-radius:11px;background:${SOFT_ACCENT};color:${ACCENT};font:700 12px/22px ${SANS};text-align:center">${n}</div>
    </td>
    <td valign="top" style="padding:1px 0 10px;font:400 14px/1.5 ${SANS};color:${INK}">${text}</td>
  </tr>`;

// ---------------------------------------------------------------- invite ---

export function inviteEmail(params: {
  inviterName: string;
  communityTitle: string;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const inviter = escapeHtml(params.inviterName);
  const community = escapeHtml(params.communityTitle);

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.invite.preheader(params.inviterName, params.communityTitle),
    eyebrow: t.invite.eyebrow,
    title: t.invite.title(community),
    body: `
      <p style="margin:0 0 18px">${t.invite.body(inviter)}</p>
      ${highlightBox(t.community, params.communityTitle)}
      <p style="margin:22px 0 12px;color:${INK};font-weight:600">${t.howItWorks}</p>
      <table role="presentation" cellpadding="0" cellspacing="0">
        ${step(1, t.invite.step1)}
        ${step(2, t.invite.step2)}
        ${step(3, t.invite.step3)}
      </table>`,
    cta: { label: t.invite.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.invite.ignore}`,
  });

  const text = [
    t.invite.textIntro(params.inviterName, params.communityTitle),
    '',
    `${t.howItWorks}:`,
    t.invite.text1,
    t.invite.text2,
    t.invite.text3,
    '',
    `${t.invite.textCta} ${params.link}`,
    '',
    t.invite.textIgnore,
  ].join('\n');

  return {
    subject: t.invite.subject(params.inviterName, params.communityTitle),
    html,
    text,
  };
}

// ------------------------------------------------- support inbox (internal) ---

const languageLabel = (locale?: string | null) =>
  locale === 'el' ? 'Greek (Cyprus)' : 'English';

const whenStamp = () =>
  new Date().toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Belgrade',
  });

const detailsTable = (rows: [string, string][]) => `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
           style="border:1px solid ${LINE};border-radius:14px;border-collapse:separate;overflow:hidden">
      ${rows
        .map(
          ([k, v], i) => `
        <tr>
          <td style="padding:12px 16px;width:38%;background:${STUB};${i ? `border-top:1px solid ${LINE};` : ''}font:600 10px ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${MUTED}">${escapeHtml(k)}</td>
          <td style="padding:12px 16px;${i ? `border-top:1px solid ${LINE};` : ''}font:600 14px ${SANS};color:${INK};word-break:break-word">${escapeHtml(v)}</td>
        </tr>`,
        )
        .join('')}
    </table>`;

type SupportUserInfo = {
  name: string;
  email: string;
  locale?: string | null;
  communityTitle?: string | null;
  joinedCommunityTitle?: string | null;
  google?: boolean;
  appUrl: string;
};

function supportUserRows(params: SupportUserInfo): [string, string][] {
  const rows: [string, string][] = [
    ['Name', params.name],
    ['Email', params.email],
    ['Language', languageLabel(params.locale)],
  ];
  if (params.google) {
    rows.push(['Signed up with', 'Google (email already confirmed)']);
  }
  if (params.communityTitle) {
    rows.push(['Created community', params.communityTitle]);
  }
  if (params.joinedCommunityTitle) {
    rows.push(['Requested to join', params.joinedCommunityTitle]);
  }
  rows.push(['When', whenStamp()]);
  return rows;
}

export function newUserEmail(params: SupportUserInfo) {
  const rows = supportUserRows(params);
  const html = layout({
    preheader: `${params.name} (${params.email}) just signed up.`,
    eyebrow: 'New registration',
    title: 'Someone just signed up',
    body: detailsTable(rows),
    cta: { label: 'Open Community Vote', url: params.appUrl },
    footer: 'Internal alert for support@communityvote.app.',
  });

  return {
    subject: `New user${params.google ? ' via Google' : ''}: ${params.name} (${params.email})`,
    html,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
  };
}

export function emailConfirmedEmail(params: SupportUserInfo) {
  const rows = supportUserRows(params);
  const html = layout({
    preheader: `${params.name} (${params.email}) confirmed their email.`,
    eyebrow: 'Email confirmed',
    title: 'Someone confirmed their email',
    body: detailsTable(rows),
    cta: { label: 'Open Community Vote', url: params.appUrl },
    footer: 'Internal alert for support@communityvote.app.',
  });

  return {
    subject: `Email confirmed: ${params.name} (${params.email})`,
    html,
    text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
  };
}

export function supportMessageEmail(params: { email: string; message: string }) {
  const message = params.message.trim();
  const html = layout({
    preheader: message.slice(0, 140),
    eyebrow: 'Help message',
    title: 'Someone needs help',
    body: `
      <div style="margin:0 0 20px;color:${INK};white-space:pre-wrap;word-break:break-word">${escapeHtml(message)}</div>
      ${detailsTable([
        ['Email', params.email],
        ['When', whenStamp()],
      ])}`,
    footer: 'Sent from the Help box on the site. Reply to this email to answer them.',
  });

  return {
    subject: `Help message from ${params.email}`,
    html,
    text: `${message}\n\nFrom: ${params.email}`,
  };
}

// ------------------------------------------------------------ vote invite ---

const formatDeadline = (date: Date, locale?: string | null) =>
  new Intl.DateTimeFormat(mailCopy(locale).dateTag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Belgrade',
    timeZoneName: 'short',
  }).format(date);

const truncate = (value: string, max: number) =>
  value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value;

export function voteInviteEmail(params: {
  voterName: string;
  communityTitle: string;
  electionTitle: string;
  description?: string | null;
  endsAt: Date;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const deadline = formatDeadline(params.endsAt, params.locale);
  const firstName =
    params.voterName.trim().split(/\s+/)[0] || t.there;
  const description = params.description?.trim()
    ? truncate(params.description.trim(), 280)
    : '';

  const ballot = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 0">
      <tr><td style="border:1.5px dashed ${PERF};border-radius:14px;background:${STUB};padding:18px 20px">
        <div style="font:600 10px ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${MUTED};padding-bottom:6px">${escapeHtml(t.ballot)} &middot; ${escapeHtml(params.communityTitle)}</div>
        <div style="font:600 22px/1.25 ${SERIF};color:${INK}">${escapeHtml(params.electionTitle)}</div>
        ${
          description
            ? `<div style="font:400 14px/1.6 ${SANS};color:${MUTED};padding-top:8px">${escapeHtml(description)}</div>`
            : ''
        }
        <div style="margin-top:14px;border-top:1px solid ${LINE};padding-top:12px">
          <div style="font:600 10px ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${MUTED};padding-bottom:3px">${escapeHtml(t.votingCloses)}</div>
          <div style="font:600 15px ${SANS};color:${INK}">${escapeHtml(deadline)}</div>
        </div>
      </td></tr>
    </table>`;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.vote.preheader(params.electionTitle, deadline),
    eyebrow: t.vote.eyebrow,
    title: t.vote.title,
    body: `
      <p style="margin:0 0 18px">${t.vote.body(escapeHtml(firstName), escapeHtml(params.communityTitle))}</p>
      ${ballot}
      <p style="margin:22px 0 0;font-size:13px;color:${MUTED}">
        ${t.vote.noLogin}
      </p>`,
    cta: { label: t.vote.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.vote.memberFooter(escapeHtml(params.communityTitle))}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.vote.textOpened(params.communityTitle),
    params.electionTitle,
    description,
    '',
    t.vote.textCloses(deadline),
    '',
    `${t.vote.textCta} ${params.link}`,
    '',
    t.vote.textOnce,
  ]
    .filter((line, i, all) => line !== '' || all[i - 1] !== '')
    .join('\n');

  return {
    subject: t.vote.subject(params.electionTitle),
    html,
    text,
  };
}

export function voteReminderEmail(params: {
  voterName: string;
  communityTitle: string;
  electionTitle: string;
  endsAt: Date;
  link: string;
  /** True when the deadline is inside the next 24 hours. */
  lastDay: boolean;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const deadline = formatDeadline(params.endsAt, params.locale);
  const firstName = params.voterName.trim().split(/\s+/)[0] || t.there;
  const eyebrow = params.lastDay ? t.reminder.lastDay : t.reminder.reminder;
  const title = params.lastDay ? t.reminder.titleLast : t.reminder.titleOpen;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.reminder.preheader(params.electionTitle, deadline),
    eyebrow,
    title,
    body: `
      <p style="margin:0 0 18px">${t.reminder.body(escapeHtml(firstName), escapeHtml(params.communityTitle))}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 0">
        <tr><td style="border:1.5px dashed ${PERF};border-radius:14px;background:${STUB};padding:18px 20px">
          <div style="font:600 10px ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${MUTED};padding-bottom:6px">${escapeHtml(t.ballot)} &middot; ${escapeHtml(params.communityTitle)}</div>
          <div style="font:600 22px/1.25 ${SERIF};color:${INK}">${escapeHtml(params.electionTitle)}</div>
          <div style="margin-top:14px;border-top:1px solid ${LINE};padding-top:12px">
            <div style="font:600 10px ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${MUTED};padding-bottom:3px">${escapeHtml(t.votingCloses)}</div>
            <div style="font:600 15px ${SANS};color:${INK}">${escapeHtml(deadline)}</div>
          </div>
        </td></tr>
      </table>
      <p style="margin:22px 0 0;font-size:13px;color:${MUTED}">
        ${t.reminder.newLink}
      </p>`,
    cta: { label: t.vote.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.vote.memberFooter(escapeHtml(params.communityTitle))}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.reminder.textNotVoted(params.communityTitle),
    params.electionTitle,
    '',
    t.vote.textCloses(deadline),
    '',
    `${t.vote.textCta} ${params.link}`,
    '',
    t.reminder.textNewLink,
    t.reminder.textOnce,
  ].join('\n');

  return {
    subject: params.lastDay
      ? t.reminder.subjectLast(params.electionTitle)
      : t.reminder.subjectOpen(params.electionTitle),
    html,
    text,
  };
}

// ---------------------------------------------------------- confirm email ---

export function confirmEmail(params: {
  name: string;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.name.trim().split(/\s+/)[0] || t.there;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.confirm.preheader,
    eyebrow: t.confirm.eyebrow,
    title: t.confirm.title,
    body: `
      <p style="margin:0 0 18px">${t.confirm.body(escapeHtml(firstName))}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 0">
        <tr><td style="border:1.5px dashed ${PERF};border-radius:14px;background:${STUB};padding:16px 20px">
          <table role="presentation" cellpadding="0" cellspacing="0">
            ${step(1, t.confirm.step1)}
            ${step(2, t.confirm.step2)}
            ${step(3, t.confirm.step3)}
          </table>
        </td></tr>
      </table>
      <p style="margin:20px 0 0;font-size:13px;color:${MUTED}">
        ${t.confirm.expire}
      </p>`,
    cta: { label: t.confirm.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.confirm.ignore}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.confirm.textThanks,
    params.link,
    '',
    t.confirm.textExpire,
    t.confirm.textIgnore,
  ].join('\n');

  return { subject: t.confirm.subject, html, text };
}

export function confirmReminderEmail(params: {
  name: string;
  link: string;
  locale?: string | null;
  supportEmail: string;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.name.trim().split(/\s+/)[0] || t.there;
  const support = escapeHtml(params.supportEmail);

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.confirmReminder.preheader,
    eyebrow: t.confirmReminder.eyebrow,
    title: t.confirmReminder.title,
    body: `
      <p style="margin:0 0 18px">${t.confirmReminder.body(escapeHtml(firstName))}</p>
      <p style="margin:0 0 4px;font-size:14px;color:${INK}">
        ${t.confirmReminder.help(support)}
      </p>`,
    cta: { label: t.confirmReminder.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.confirmReminder.ignore}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.confirmReminder.textBody,
    '',
    `${t.confirmReminder.textCta} ${params.link}`,
    '',
    t.confirmReminder.textHelp(params.supportEmail),
    t.confirmReminder.textIgnore,
  ].join('\n');

  return { subject: t.confirmReminder.subject, html, text };
}

// --------------------------------------------------------- password reset ---

export function passwordResetEmail(params: {
  name: string;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.name.trim().split(/\s+/)[0] || t.there;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.passwordReset.preheader,
    eyebrow: t.passwordReset.eyebrow,
    title: t.passwordReset.title,
    body: `
      <p style="margin:0 0 18px">${t.passwordReset.body(escapeHtml(firstName))}</p>
      <p style="margin:0;font-size:13px;color:${MUTED}">
        ${t.passwordReset.expire}
      </p>`,
    cta: { label: t.passwordReset.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.passwordReset.ignore}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.passwordReset.textBody,
    params.link,
    '',
    t.passwordReset.textExpire,
    t.passwordReset.textIgnore,
  ].join('\n');

  return { subject: t.passwordReset.subject, html, text };
}

// ------------------------------------------------ pending member (admin) ---

export function pendingMemberEmail(params: {
  adminName: string;
  memberName: string;
  memberEmail: string;
  communityTitle: string;
  /** Everyone currently waiting, including this person. */
  pendingCount: number;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.adminName.trim().split(/\s+/)[0] || t.there;
  const others = params.pendingCount - 1;
  const waiting =
    others > 0
      ? t.pending.waitingMany(params.pendingCount)
      : t.pending.waitingOne;

  const rows: [string, string][] = [
    [t.name, params.memberName],
    [t.email, params.memberEmail],
    [t.community, params.communityTitle],
  ];
  const table = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0"
           style="border:1px solid ${LINE};border-radius:14px;border-collapse:separate;overflow:hidden">
      ${rows
        .map(
          ([k, v], i) => `
        <tr>
          <td style="padding:12px 16px;width:32%;background:${STUB};${i ? `border-top:1px solid ${LINE};` : ''}font:600 10px ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${MUTED}">${escapeHtml(k)}</td>
          <td style="padding:12px 16px;${i ? `border-top:1px solid ${LINE};` : ''}font:600 14px ${SANS};color:${INK};word-break:break-word">${escapeHtml(v)}</td>
        </tr>`,
        )
        .join('')}
    </table>`;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.pending.preheader(
      params.memberName,
      params.communityTitle,
      waiting,
    ),
    eyebrow: t.pending.eyebrow,
    title: t.pending.title(escapeHtml(params.memberName)),
    body: `
      <p style="margin:0 0 18px">${t.pending.body(escapeHtml(firstName), escapeHtml(waiting))}</p>
      ${table}
      <p style="margin:20px 0 0;font-size:13px;color:${MUTED}">
        ${t.pending.onlyApprove}
      </p>`,
    cta: { label: t.pending.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.pending.footer(escapeHtml(params.communityTitle))}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.pending.textAsked(
      params.memberName,
      params.memberEmail,
      params.communityTitle,
      waiting,
    ),
    '',
    `${t.pending.textCta} ${params.link}`,
  ].join('\n');

  return {
    subject: t.pending.subject(params.memberName, params.communityTitle),
    html,
    text,
  };
}

// --------------------------------------------------- approved (member) ---

export function memberApprovedEmail(params: {
  name: string;
  communityTitle: string;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.name.trim().split(/\s+/)[0] || t.there;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.approved.preheader(params.communityTitle),
    eyebrow: t.approved.eyebrow,
    title: t.approved.title(escapeHtml(params.communityTitle)),
    body: `
      <p style="margin:0 0 18px">${t.approved.body(escapeHtml(firstName))}</p>
      ${highlightBox(t.community, params.communityTitle)}
      <p style="margin:22px 0 12px;color:${INK};font-weight:600">${t.approved.next}</p>
      <table role="presentation" cellpadding="0" cellspacing="0">
        ${step(1, t.approved.step1)}
        ${step(2, t.approved.step2)}
        ${step(3, t.approved.step3)}
      </table>`,
    cta: { label: t.approved.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.approved.footer(escapeHtml(params.communityTitle))}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.approved.textApproved(params.communityTitle),
    t.approved.textWhen,
    '',
    `${t.approved.textCta} ${params.link}`,
  ].join('\n');

  return {
    subject: t.approved.subject(params.communityTitle),
    html,
    text,
  };
}

// ------------------------------------------------- promoted (new admin) ---

export function memberPromotedEmail(params: {
  name: string;
  communityTitle: string;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.name.trim().split(/\s+/)[0] || t.there;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.promoted.preheader(params.communityTitle),
    eyebrow: t.promoted.eyebrow,
    title: t.promoted.title(escapeHtml(params.communityTitle)),
    body: `
      <p style="margin:0 0 18px">${t.promoted.body(escapeHtml(firstName))}</p>
      ${highlightBox(t.community, params.communityTitle)}
      <p style="margin:22px 0 12px;color:${INK};font-weight:600">${t.promoted.next}</p>
      <table role="presentation" cellpadding="0" cellspacing="0">
        ${step(1, t.promoted.step1)}
        ${step(2, t.promoted.step2)}
        ${step(3, t.promoted.step3)}
      </table>
      <p style="margin:20px 0 0;font-size:13px;color:${MUTED}">
        ${t.promoted.note}
      </p>`,
    cta: { label: t.promoted.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.promoted.footer(escapeHtml(params.communityTitle))}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.promoted.textPromoted(params.communityTitle),
    '',
    `${t.promoted.textCta} ${params.link}`,
  ].join('\n');

  return {
    subject: t.promoted.subject(params.communityTitle),
    html,
    text,
  };
}

// ---------------------------------------------------------- results ---

export function voteResultsEmail(params: {
  voterName: string;
  communityTitle: string;
  electionTitle: string;
  link: string;
  locale?: string | null;
}) {
  const t = mailCopy(params.locale);
  const firstName = params.voterName.trim().split(/\s+/)[0] || t.there;

  const html = layout({
    lang: parseMailLocale(params.locale),
    preheader: t.results.preheader(params.electionTitle),
    eyebrow: t.results.eyebrow,
    title: t.results.title,
    body: `
      <p style="margin:0 0 18px">${t.results.body(escapeHtml(firstName), escapeHtml(params.communityTitle))}</p>
      ${highlightBox(t.ballot, params.electionTitle)}
      <p style="margin:20px 0 0;font-size:13px;color:${MUTED}">
        ${t.results.forward}
      </p>`,
    cta: { label: t.results.cta, url: params.link },
    footer: `
      ${t.pasteLink}<br>
      <a href="${escapeHtml(params.link)}" style="color:${ACCENT};word-break:break-all">${escapeHtml(params.link)}</a>
      <br><br>
      ${t.vote.memberFooter(escapeHtml(params.communityTitle))}`,
  });

  const text = [
    t.vote.textHi(firstName),
    '',
    t.results.textFinished(params.communityTitle),
    params.electionTitle,
    '',
    `${t.results.textCta} ${params.link}`,
    '',
    t.results.textAnyone,
  ].join('\n');

  return {
    subject: t.results.subject(params.electionTitle),
    html,
    text,
  };
}
