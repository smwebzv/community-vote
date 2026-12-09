import type { Locale } from '@community-vote/shared';

export type MailLocale = Locale;

export function parseMailLocale(value?: string | null): MailLocale {
  return value === 'el' ? 'el' : 'en';
}

const en = {
  lang: 'en',
  dateTag: 'en-GB',
  there: 'there',
  pasteLink: 'Button not working? Paste this link into your browser:',
  community: 'Community',
  ballot: 'Ballot',
  name: 'Name',
  email: 'Email',
  createdCommunity: 'Created community',
  requestedJoin: 'Requested to join',
  when: 'When',
  votingCloses: 'Voting closes',
  howItWorks: 'How it works',
  invite: {
    preheader: (inviter: string, community: string) =>
      `${inviter} invited you to vote in ${community}.`,
    eyebrow: "You're invited",
    title: (community: string) => `Join ${community}`,
    body: (inviter: string) =>
      `<strong style="color:#302420">${inviter}</strong> invited you to take part in the private votes of this community.`,
    step1:
      'Open the invitation and <strong>create an account</strong>, or log in if you already have one.',
    step2:
      'Your request is sent to the community admin for <strong>approval</strong>.',
    step3: 'Once approved you can cast your ballot. One member, one vote.',
    cta: 'Accept invitation',
    ignore:
      "Didn't expect this email? You can safely ignore it. Nothing happens unless you accept.",
    subject: (inviter: string, community: string) =>
      `${inviter} invited you to join ${community}`,
    textIntro: (inviter: string, community: string) =>
      `${inviter} invited you to join "${community}" on Community Vote.`,
    text1: '1. Open the link and create an account (or log in).',
    text2: '2. The community admin approves your request.',
    text3: '3. Cast your ballot. One member, one vote.',
    textCta: 'Accept the invitation:',
    textIgnore: "Didn't expect this email? You can safely ignore it.",
  },
  vote: {
    preheader: (title: string, deadline: string) =>
      `Vote on "${title}" before ${deadline}.`,
    eyebrow: 'New ballot',
    title: `Your vote is open`,
    body: (name: string, community: string) =>
      `Hi ${name}, a new vote just opened in <strong style="color:#302420">${community}</strong>. It takes less than a minute.`,
    noLogin: '<strong style="color:#302420">No login needed.</strong> This link is personal and works once. Please don&rsquo;t forward it.',
    cta: 'Cast my vote',
    memberFooter: (community: string) =>
      `You receive this because you are a member of ${community} on Community Vote.`,
    subject: (title: string) => `Vote now: ${title}`,
    textHi: (name: string) => `Hi ${name},`,
    textOpened: (community: string) =>
      `A new vote just opened in "${community}":`,
    textCloses: (deadline: string) => `Voting closes: ${deadline}`,
    textCta: 'Cast your vote (no login needed):',
    textOnce: 'This link is personal and works once. Please do not forward it.',
  },
  reminder: {
    lastDay: 'Last day',
    reminder: 'Reminder',
    titleLast: `Last day to vote`,
    titleOpen: `Your vote is still open`,
    preheader: (title: string, deadline: string) =>
      `${title} closes ${deadline}.`,
    body: (name: string, community: string) =>
      `Hi ${name}, you have not voted yet in <strong style="color:#302420">${community}</strong>.`,
    newLink:
      '<strong style="color:#302420">This is a new link.</strong> The one in the earlier email no longer works. It is personal and works once. Please don&rsquo;t forward it.',
    subjectLast: (title: string) => `Last day to vote: ${title}`,
    subjectOpen: (title: string) => `Reminder: ${title} is still open`,
    textNotVoted: (community: string) =>
      `You have not voted yet in "${community}":`,
    textNewLink:
      'This is a new link. The one in the earlier email no longer works.',
    textOnce: 'It is personal and works once. Please do not forward it.',
  },
  confirm: {
    preheader: 'One tap to confirm your email and finish creating your account.',
    eyebrow: 'Confirm your email',
    title: `One last step`,
    body: (name: string) =>
      `Hi ${name}, thanks for signing up to Community Vote. Please confirm that this is your email address so you can log in.`,
    step1: '<strong>Confirm</strong> your email with the button below.',
    step2: '<strong>Log in</strong> with the email and password you chose.',
    step3:
      'If you joined a community, an admin will <strong>approve</strong> you before you can vote.',
    expire:
      'This link works once and expires after a while. If it does, just try to log in and we&rsquo;ll offer to send you a new one.',
    cta: 'Confirm my email',
    ignore:
      "Didn't create an account? You can safely ignore this email. Nothing happens unless you confirm.",
    subject: 'Confirm your email for Community Vote',
    textThanks:
      'Thanks for signing up to Community Vote. Please confirm your email address:',
    textExpire:
      'This link works once and expires after a while. If it does, try to log in and we will offer to send you a new one.',
    textIgnore: "Didn't create an account? You can safely ignore this email.",
  },
  confirmReminder: {
    preheader: 'Need a hand finishing your Community Vote account?',
    eyebrow: 'Just checking in',
    title: `Is everything okay?`,
    body: (name: string) =>
      `Hi ${name}, you created a Community Vote account but have not confirmed your email yet. If something is unclear, we are here to help.`,
    cta: 'Confirm my email',
    help: (support: string) =>
      `Questions, or stuck? Write to us at <a href="mailto:${support}" style="color:#871c2a;font-weight:600">${support}</a> — we read every message.`,
    ignore:
      "Didn't mean to sign up? You can ignore this email. Nothing happens unless you confirm.",
    subject: 'Just checking in — confirm your email when you are ready',
    textBody:
      'You created a Community Vote account but have not confirmed your email yet. If something is unclear, we are here to help.',
    textCta: 'Confirm your email:',
    textHelp: (support: string) =>
      `Questions, or stuck? Write to us at ${support} — we read every message.`,
    textIgnore: "Didn't mean to sign up? You can ignore this email.",
  },
  passwordReset: {
    preheader: 'Choose a new password for your Community Vote account.',
    eyebrow: 'Reset your password',
    title: `Choose a new password`,
    body: (name: string) =>
      `Hi ${name}, someone (hopefully you) asked to reset the password of your Community Vote account. Use the button below to choose a new one.`,
    cta: 'Choose a new password',
    expire:
      'This link works once and expires after a while. If it does, ask for a new one on the login page.',
    ignore:
      "Didn't ask for this? You can safely ignore this email. Your password stays the same.",
    subject: 'Reset your Community Vote password',
    textBody:
      'Someone (hopefully you) asked to reset the password of your Community Vote account. Choose a new one here:',
    textExpire:
      'This link works once and expires after a while. If it does, ask for a new one on the login page.',
    textIgnore:
      "Didn't ask for this? You can ignore this email. Your password stays the same.",
  },
  pending: {
    waitingMany: (n: number) =>
      `${n} people are waiting for your approval.`,
    waitingOne: '1 person is waiting for your approval.',
    preheader: (name: string, community: string, waiting: string) =>
      `${name} asked to join ${community}. ${waiting}`,
    eyebrow: 'Waiting for approval',
    title: (name: string) => `${name} wants to join`,
    body: (admin: string, waiting: string) =>
      `Hi ${admin}, someone signed up through your invitation link and needs your approval before they can vote. ${waiting}`,
    onlyApprove:
      'Only approve people you know. They can&rsquo;t see elections or vote until you do.',
    cta: 'Review request',
    footer: (community: string) =>
      `You get this email because you are an admin of ${community}.`,
    subject: (name: string, community: string) =>
      `${name} wants to join ${community}`,
    textAsked: (name: string, email: string, community: string, waiting: string) =>
      `${name} (${email}) asked to join "${community}" and needs your approval. ${waiting}`,
    textCta: 'Review the request:',
  },
  approved: {
    preheader: (community: string) => `You can now vote in ${community}.`,
    eyebrow: "You're approved",
    title: (community: string) => `Welcome to ${community}`,
    body: (name: string) =>
      `Hi ${name}, an admin approved your request. You are now a member of this community.`,
    next: 'What happens next',
    step1:
      'When a vote opens, we email you a <strong>personal voting link</strong>.',
    step2: 'Open it and pick your option. One member, one vote.',
    step3: 'Log in any time to see open votes and past results.',
    cta: 'Log in',
    footer: (community: string) =>
      `You get this email because you asked to join ${community}.`,
    subject: (community: string) =>
      `You're approved: welcome to ${community}`,
    textApproved: (community: string) =>
      `An admin approved your request to join "${community}".`,
    textWhen: 'When a vote opens, we will email you a personal voting link.',
    textCta: 'Log in:',
  },
  promoted: {
    preheader: (community: string) => `You can now run votes in ${community}.`,
    eyebrow: 'New admin',
    title: (community: string) => `You're now an admin of ${community}`,
    body: (name: string) =>
      `Hi ${name}, another admin gave you admin rights in this community.`,
    next: 'What you can do now',
    step1: 'Create votes, schedule them and close them.',
    step2: 'Approve or reject people who ask to join, and invite new members.',
    step3: 'Print the record of a closed vote for the minutes.',
    note: 'You still vote like every other member: one member, one vote.',
    cta: 'Open the admin area',
    footer: (community: string) =>
      `You get this email because an admin of ${community} made you an admin.`,
    subject: (community: string) => `You're now an admin of ${community}`,
    textPromoted: (community: string) =>
      `Another admin gave you admin rights in "${community}". You can now create and close votes, approve members and invite people.`,
    textCta: 'Open the admin area:',
  },
  results: {
    preheader: (title: string) =>
      `Voting on "${title}" has closed. See the result.`,
    eyebrow: 'Results are in',
    title: `The vote is closed`,
    body: (name: string, community: string) =>
      `Hi ${name}, voting in <strong style="color:#302420">${community}</strong> has finished. Anyone with the link can see the result. Ballots stay anonymous.`,
    cta: 'See the results',
    forward:
      'You can forward this link. It does not show how anyone voted.',
    subject: (title: string) => `Results: ${title}`,
    textFinished: (community: string) =>
      `Voting in "${community}" has finished:`,
    textCta: 'See the results:',
    textAnyone:
      'Anyone with the link can open it. It does not show how anyone voted.',
  },
};

const el: typeof en = {
  lang: 'el',
  dateTag: 'el-CY',
  there: '',
  pasteLink: 'Δεν δουλεύει το κουμπί; Επικολλήστε αυτόν τον σύνδεσμο στον περιηγητή:',
  community: 'Κοινότητα',
  ballot: 'Ψηφοδέλτιο',
  name: 'Όνομα',
  email: 'Email',
  createdCommunity: 'Δημιουργημένη κοινότητα',
  requestedJoin: 'Αίτημα ένταξης',
  when: 'Πότε',
  votingCloses: 'Η ψηφοφορία κλείνει',
  howItWorks: 'Πώς λειτουργεί',
  invite: {
    preheader: (inviter, community) =>
      `Ο/Η ${inviter} σας προσκάλεσε να ψηφίσετε στο ${community}.`,
    eyebrow: 'Πρόσκληση',
    title: (community) => `Ένταξη στο ${community}`,
    body: (inviter) =>
      `Ο/Η <strong style="color:#302420">${inviter}</strong> σας προσκάλεσε στις ιδιωτικές ψηφοφορίες αυτής της κοινότητας.`,
    step1:
      'Ανοίξτε την πρόσκληση και <strong>δημιουργήστε λογαριασμό</strong>, ή συνδεθείτε αν έχετε ήδη.',
    step2:
      'Το αίτημα στέλνεται στον διαχειριστή για <strong>έγκριση</strong>.',
    step3: 'Μόλις εγκριθείτε, ψηφίζετε. Ένα μέλος, μία ψήφος.',
    cta: 'Αποδοχή πρόσκλησης',
    ignore:
      'Δεν περιμένατε αυτό το email; Μπορείτε να το αγνοήσετε. Δεν γίνεται τίποτα αν δεν αποδεχτείτε.',
    subject: (inviter, community) =>
      `Ο/Η ${inviter} σας προσκάλεσε στο ${community}`,
    textIntro: (inviter, community) =>
      `Ο/Η ${inviter} σας προσκάλεσε στο «${community}» στο Community Vote.`,
    text1: '1. Ανοίξτε τον σύνδεσμο και δημιουργήστε λογαριασμό (ή συνδεθείτε).',
    text2: '2. Ο διαχειριστής εγκρίνει το αίτημα.',
    text3: '3. Ψηφίστε. Ένα μέλος, μία ψήφος.',
    textCta: 'Αποδοχή πρόσκλησης:',
    textIgnore: 'Δεν περιμένατε αυτό το email; Μπορείτε να το αγνοήσετε.',
  },
  vote: {
    preheader: (title, deadline) =>
      `Ψηφίστε στο «${title}» πριν από ${deadline}.`,
    eyebrow: 'Νέο ψηφοδέλτιο',
    title: `Η ψήφος σας είναι ανοιχτή`,
    body: (name, community) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}άνοιξε νέα ψηφοφορία στο <strong style="color:#302420">${community}</strong>. Παίρνει λιγότερο από ένα λεπτό.`,
    noLogin:
      '<strong style="color:#302420">Χωρίς σύνδεση.</strong> Ο σύνδεσμος είναι προσωπικός και ισχύει μία φορά. Μην τον προωθήσετε.',
    cta: 'Ψηφίζω',
    memberFooter: (community) =>
      `Το λαμβάνετε επειδή είστε μέλος του ${community} στο Community Vote.`,
    subject: (title) => `Ψηφίστε τώρα: ${title}`,
    textHi: (name) => (name ? `Γεια σας ${name},` : 'Γεια σας,'),
    textOpened: (community) => `Άνοιξε νέα ψηφοφορία στο «${community}»:`,
    textCloses: (deadline) => `Η ψηφοφορία κλείνει: ${deadline}`,
    textCta: 'Ψηφίστε (χωρίς σύνδεση):',
    textOnce: 'Ο σύνδεσμος είναι προσωπικός και ισχύει μία φορά. Μην τον προωθήσετε.',
  },
  reminder: {
    lastDay: 'Τελευταία μέρα',
    reminder: 'Υπενθύμιση',
    titleLast: `Τελευταία μέρα να ψηφίσετε`,
    titleOpen: `Η ψήφος σας είναι ακόμα ανοιχτή`,
    preheader: (title, deadline) => `${title} κλείνει ${deadline}.`,
    body: (name, community) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}δεν έχετε ψηφίσει ακόμα στο <strong style="color:#302420">${community}</strong>.`,
    newLink:
      '<strong style="color:#302420">Αυτός είναι νέος σύνδεσμος.</strong> Ο προηγούμενος δεν ισχύει πλέον. Είναι προσωπικός και ισχύει μία φορά. Μην τον προωθήσετε.',
    subjectLast: (title) => `Τελευταία μέρα για ψήφο: ${title}`,
    subjectOpen: (title) => `Υπενθύμιση: το ${title} είναι ακόμα ανοιχτό`,
    textNotVoted: (community) => `Δεν έχετε ψηφίσει ακόμα στο «${community}»:`,
    textNewLink: 'Αυτός είναι νέος σύνδεσμος. Ο προηγούμενος δεν ισχύει πλέον.',
    textOnce: 'Είναι προσωπικός και ισχύει μία φορά. Μην τον προωθήσετε.',
  },
  confirm: {
    preheader: 'Ένα πάτημα για επιβεβαίωση του email και ολοκλήρωση του λογαριασμού.',
    eyebrow: 'Επιβεβαίωση email',
    title: `Ένα τελευταίο βήμα`,
    body: (name) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}ευχαριστούμε για την εγγραφή στο Community Vote. Επιβεβαιώστε αυτή τη διεύθυνση για να συνδεθείτε.`,
    step1: '<strong>Επιβεβαιώστε</strong> το email με το κουμπί παρακάτω.',
    step2: '<strong>Συνδεθείτε</strong> με το email και τον κωδικό που επιλέξατε.',
    step3:
      'Αν ενταχθήκατε σε κοινότητα, ένας διαχειριστής θα σας <strong>εγκρίνει</strong> πριν ψηφίσετε.',
    expire:
      'Ο σύνδεσμος ισχύει μία φορά και λήγει μετά από λίγο. Αν λήξει, δοκιμάστε να συνδεθείτε και θα σας στείλουμε νέο.',
    cta: 'Επιβεβαίωση email',
    ignore:
      'Δεν δημιουργήσατε λογαριασμό; Μπορείτε να αγνοήσετε αυτό το email. Δεν γίνεται τίποτα αν δεν επιβεβαιώσετε.',
    subject: 'Επιβεβαιώστε το email για το Community Vote',
    textThanks:
      'Ευχαριστούμε για την εγγραφή στο Community Vote. Επιβεβαιώστε τη διεύθυνσή σας:',
    textExpire:
      'Ο σύνδεσμος ισχύει μία φορά και λήγει μετά από λίγο. Αν λήξει, δοκιμάστε να συνδεθείτε και θα σας στείλουμε νέο.',
    textIgnore:
      'Δεν δημιουργήσατε λογαριασμό; Μπορείτε να αγνοήσετε αυτό το email.',
  },
  confirmReminder: {
    preheader: 'Χρειάζεστε βοήθεια με την ολοκλήρωση του λογαριασμού;',
    eyebrow: 'Ένα γρήγορο check-in',
    title: `Είναι όλα εντάξει;`,
    body: (name) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}δημιουργήσατε λογαριασμό στο Community Vote αλλά δεν έχετε επιβεβαιώσει ακόμα το email. Αν κάτι δεν είναι σαφές, είμαστε εδώ να βοηθήσουμε.`,
    cta: 'Επιβεβαίωση email',
    help: (support) =>
      `Ερωτήσεις ή πρόβλημα; Γράψτε μας στο <a href="mailto:${support}" style="color:#871c2a;font-weight:600">${support}</a> — διαβάζουμε κάθε μήνυμα.`,
    ignore:
      'Δεν θέλατε να εγγραφείτε; Αγνοήστε αυτό το email. Δεν γίνεται τίποτα αν δεν επιβεβαιώσετε.',
    subject: 'Είναι όλα εντάξει; Επιβεβαιώστε το email όταν είστε έτοιμοι',
    textBody:
      'Δημιουργήσατε λογαριασμό στο Community Vote αλλά δεν έχετε επιβεβαιώσει ακόμα το email. Αν κάτι δεν είναι σαφές, είμαστε εδώ να βοηθήσουμε.',
    textCta: 'Επιβεβαιώστε το email:',
    textHelp: (support) =>
      `Ερωτήσεις ή πρόβλημα; Γράψτε μας στο ${support} — διαβάζουμε κάθε μήνυμα.`,
    textIgnore:
      'Δεν θέλατε να εγγραφείτε; Αγνοήστε αυτό το email.',
  },
  passwordReset: {
    preheader: 'Επιλέξτε νέο κωδικό για τον λογαριασμό σας στο Community Vote.',
    eyebrow: 'Επαναφορά κωδικού',
    title: `Επιλέξτε νέο κωδικό`,
    body: (name) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}ζητήθηκε επαναφορά του κωδικού για τον λογαριασμό σας στο Community Vote. Πατήστε το κουμπί παρακάτω για να επιλέξετε νέο.`,
    cta: 'Επιλογή νέου κωδικού',
    expire:
      'Ο σύνδεσμος ισχύει μία φορά και λήγει μετά από λίγο. Αν λήξει, ζητήστε νέο από τη σελίδα σύνδεσης.',
    ignore:
      'Δεν το ζητήσατε εσείς; Αγνοήστε αυτό το email. Ο κωδικός σας δεν αλλάζει.',
    subject: 'Επαναφορά κωδικού για το Community Vote',
    textBody:
      'Ζητήθηκε επαναφορά του κωδικού για τον λογαριασμό σας στο Community Vote. Επιλέξτε νέο εδώ:',
    textExpire:
      'Ο σύνδεσμος ισχύει μία φορά και λήγει μετά από λίγο. Αν λήξει, ζητήστε νέο από τη σελίδα σύνδεσης.',
    textIgnore:
      'Δεν το ζητήσατε εσείς; Αγνοήστε αυτό το email. Ο κωδικός σας δεν αλλάζει.',
  },
  pending: {
    waitingMany: (n) => `${n} άτομα περιμένουν την έγκρισή σας.`,
    waitingOne: '1 άτομο περιμένει την έγκρισή σας.',
    preheader: (name, community, waiting) =>
      `Ο/Η ${name} ζήτησε ένταξη στο ${community}. ${waiting}`,
    eyebrow: 'Αναμονή έγκρισης',
    title: (name) => `Ο/Η ${name} θέλει να ενταχθεί`,
    body: (admin, waiting) =>
      `${admin ? `Γεια σας ${admin}, ` : 'Γεια σας, '}κάποιος εγγράφηκε μέσω του συνδέσμου πρόσκλησης και χρειάζεται έγκριση πριν ψηφίσει. ${waiting}`,
    onlyApprove:
      'Εγκρίνετε μόνο άτομα που γνωρίζετε. Δεν βλέπουν ψηφοφορίες και δεν ψηφίζουν μέχρι τότε.',
    cta: 'Έλεγχος αιτήματος',
    footer: (community) =>
      `Το λαμβάνετε επειδή είστε διαχειριστής του ${community}.`,
    subject: (name, community) =>
      `Ο/Η ${name} θέλει να ενταχθεί στο ${community}`,
    textAsked: (name, email, community, waiting) =>
      `Ο/Η ${name} (${email}) ζήτησε ένταξη στο «${community}» και χρειάζεται έγκριση. ${waiting}`,
    textCta: 'Έλεγχος αιτήματος:',
  },
  approved: {
    preheader: (community) => `Μπορείτε πλέον να ψηφίζετε στο ${community}.`,
    eyebrow: 'Εγκριθήκατε',
    title: (community) => `Καλώς ήρθατε στο ${community}`,
    body: (name) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}ένας διαχειριστής ενέκρινε το αίτημά σας. Είστε πλέον μέλος αυτής της κοινότητας.`,
    next: 'Τι ακολουθεί',
    step1:
      'Όταν ανοίξει ψηφοφορία, σας στέλνουμε <strong>προσωπικό σύνδεσμο ψήφου</strong>.',
    step2: 'Ανοίξτε τον και επιλέξτε. Ένα μέλος, μία ψήφος.',
    step3: 'Συνδεθείτε οποτεδήποτε για ανοιχτές ψηφοφορίες και αποτελέσματα.',
    cta: 'Σύνδεση',
    footer: (community) =>
      `Το λαμβάνετε επειδή ζητήσατε ένταξη στο ${community}.`,
    subject: (community) => `Εγκριθήκατε: καλώς ήρθατε στο ${community}`,
    textApproved: (community) =>
      `Ένας διαχειριστής ενέκρινε το αίτημα ένταξης στο «${community}».`,
    textWhen: 'Όταν ανοίξει ψηφοφορία, θα σας στείλουμε προσωπικό σύνδεσμο ψήφου.',
    textCta: 'Σύνδεση:',
  },
  promoted: {
    preheader: (community) =>
      `Μπορείτε πλέον να διαχειρίζεστε ψηφοφορίες στο ${community}.`,
    eyebrow: 'Νέος διαχειριστής',
    title: (community) => `Είστε πλέον διαχειριστής στο ${community}`,
    body: (name) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}ένας άλλος διαχειριστής σας έδωσε δικαιώματα διαχειριστή σε αυτή την κοινότητα.`,
    next: 'Τι μπορείτε να κάνετε τώρα',
    step1: 'Να δημιουργείτε, να προγραμματίζετε και να κλείνετε ψηφοφορίες.',
    step2:
      'Να εγκρίνετε ή να απορρίπτετε αιτήματα ένταξης και να προσκαλείτε νέα μέλη.',
    step3: 'Να εκτυπώνετε το πρακτικό μιας κλειστής ψηφοφορίας.',
    note: 'Ψηφίζετε όπως κάθε άλλο μέλος: ένα μέλος, μία ψήφος.',
    cta: 'Άνοιγμα διαχείρισης',
    footer: (community) =>
      `Το λαμβάνετε επειδή ένας διαχειριστής του ${community} σας όρισε διαχειριστή.`,
    subject: (community) => `Είστε πλέον διαχειριστής στο ${community}`,
    textPromoted: (community) =>
      `Ένας άλλος διαχειριστής σας έδωσε δικαιώματα διαχειριστή στο «${community}». Μπορείτε πλέον να δημιουργείτε και να κλείνετε ψηφοφορίες, να εγκρίνετε μέλη και να στέλνετε προσκλήσεις.`,
    textCta: 'Άνοιγμα διαχείρισης:',
  },
  results: {
    preheader: (title) =>
      `Η ψηφοφορία «${title}» έκλεισε. Δείτε το αποτέλεσμα.`,
    eyebrow: 'Τα αποτελέσματα βγήκαν',
    title: `Η ψηφοφορία έκλεισε`,
    body: (name, community) =>
      `${name ? `Γεια σας ${name}, ` : 'Γεια σας, '}η ψηφοφορία στο <strong style="color:#302420">${community}</strong> ολοκληρώθηκε. Όποιος έχει τον σύνδεσμο βλέπει το αποτέλεσμα. Τα ψηφοδέλτια μένουν ανώνυμα.`,
    cta: 'Δείτε τα αποτελέσματα',
    forward:
      'Μπορείτε να προωθήσετε αυτόν τον σύνδεσμο. Δεν δείχνει πώς ψήφισε κανείς.',
    subject: (title) => `Αποτελέσματα: ${title}`,
    textFinished: (community) =>
      `Η ψηφοφορία στο «${community}» ολοκληρώθηκε:`,
    textCta: 'Δείτε τα αποτελέσματα:',
    textAnyone:
      'Όποιος έχει τον σύνδεσμο μπορεί να τον ανοίξει. Δεν δείχνει πώς ψήφισε κανείς.',
  },
};

export function mailCopy(locale?: string | null) {
  return parseMailLocale(locale) === 'el' ? el : en;
}
