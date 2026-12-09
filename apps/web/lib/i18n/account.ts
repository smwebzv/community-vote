import type { Locale } from "./config";

/** Copy for the account page (data export, deletion) and co-admins. */
export type AccountCopy = {
  eyebrow: string;
  title: string;
  lead: string;
  name: string;
  email: string;
  dataTitle: string;
  dataBody: string;
  download: string;
  preparing: string;
  downloadFail: string;
  deleteTitle: string;
  deleteBody: string;
  deleteKeeps: string;
  deleteConfirm: string;
  deleteButton: string;
  deleting: string;
  emailMismatch: string;
  blockedSubscription: string;
  goBilling: string;
  blockedAdmin: string;
  goMembers: string;
  deleteFail: string;
  deletedTitle: string;
  deletedBody: string;
  home: string;
  // Co-admins on the members page.
  adminsTitle: string;
  adminsLead: string;
  you: string;
  adminBadge: string;
  makeAdmin: string;
  confirmTitle: string;
  confirmBody: string;
  confirmPlan: string;
  confirm: string;
  cancel: string;
  saving: string;
  promoteFail: string;
  // Taking admin rights back.
  removeAdmin: string;
  removeTitle: string;
  removeBody: string;
  removeConfirm: string;
  removing: string;
  removeFail: string;
};

const en: AccountCopy = {
  eyebrow: "Account",
  title: "Your account",
  lead: "Your details, a copy of your data, and deleting the account.",
  name: "Name",
  email: "Email",
  dataTitle: "Your data",
  dataBody:
    "Download what Community Vote holds about you: your profile, your communities, and which votes you took part in and when (never what you chose). It comes as a JSON file.",
  download: "Download my data",
  preparing: "Preparing…",
  downloadFail: "Couldn't prepare your data. Please try again.",
  deleteTitle: "Delete account",
  deleteBody:
    "This removes your profile, your memberships, the record of which votes you took part in, and your login. It can't be undone.",
  deleteKeeps:
    "Ballots you cast stay in past results, so those results don't change, but nothing links them to you.",
  deleteConfirm: "Type your email to confirm",
  deleteButton: "Delete my account",
  deleting: "Deleting…",
  emailMismatch: "That isn't the email of this account.",
  blockedSubscription:
    "You still have an active subscription. Cancel it under Billing first; you can delete the account once it is set to end.",
  goBilling: "Go to Billing",
  blockedAdmin:
    "You are the only admin of “{title}”, which still has members. Make one of them an admin first, so the community isn't left without one.",
  goMembers: "Open members",
  deleteFail: "Something went wrong. Please try again.",
  deletedTitle: "Your account has been deleted",
  deletedBody:
    "We removed your profile and your login. Thank you for using Community Vote.",
  home: "Back to home",
  adminsTitle: "Admins",
  adminsLead:
    "Admins create and close votes, approve members and invite people.",
  you: "You",
  adminBadge: "Admin",
  makeAdmin: "Make admin",
  confirmTitle: "Make {name} an admin?",
  confirmBody:
    "They will be able to create and close votes, approve and reject members, and invite people, just like you. You can take admin rights back later on this page.",
  confirmPlan:
    "Votes in this community are covered by the biggest plan among its admins.",
  confirm: "Make admin",
  cancel: "Cancel",
  saving: "Saving…",
  promoteFail: "Couldn't make this member an admin. Please try again.",
  removeAdmin: "Remove admin",
  removeTitle: "Remove {name} as admin?",
  removeBody:
    "They stay a member and can still vote. They can no longer create or close votes, approve members or invite people.",
  removeConfirm: "Remove admin",
  removing: "Removing…",
  removeFail: "Couldn't remove admin rights. Please try again.",
};

const el: AccountCopy = {
  eyebrow: "Λογαριασμός",
  title: "Ο λογαριασμός σας",
  lead: "Τα στοιχεία σας, αντίγραφο των δεδομένων σας και διαγραφή του λογαριασμού.",
  name: "Όνομα",
  email: "Email",
  dataTitle: "Τα δεδομένα σας",
  dataBody:
    "Κατεβάστε όσα κρατά το Community Vote για εσάς: το προφίλ σας, τις κοινότητές σας και σε ποιες ψηφοφορίες συμμετείχατε και πότε (ποτέ τι επιλέξατε). Σε αρχείο JSON.",
  download: "Λήψη των δεδομένων μου",
  preparing: "Προετοιμασία…",
  downloadFail: "Δεν ετοιμάστηκαν τα δεδομένα σας. Δοκιμάστε ξανά.",
  deleteTitle: "Διαγραφή λογαριασμού",
  deleteBody:
    "Διαγράφονται το προφίλ σας, οι συμμετοχές σας σε κοινότητες, η καταγραφή των ψηφοφοριών στις οποίες συμμετείχατε και η σύνδεσή σας. Δεν αναιρείται.",
  deleteKeeps:
    "Τα ψηφοδέλτια που δώσατε μένουν στα παλιά αποτελέσματα, ώστε να μην αλλάξουν, αλλά τίποτα δεν τα συνδέει με εσάς.",
  deleteConfirm: "Γράψτε το email σας για επιβεβαίωση",
  deleteButton: "Διαγραφή του λογαριασμού μου",
  deleting: "Διαγραφή…",
  emailMismatch: "Αυτό δεν είναι το email αυτού του λογαριασμού.",
  blockedSubscription:
    "Έχετε ακόμη ενεργή συνδρομή. Ακυρώστε την πρώτα στη Χρέωση· μπορείτε να διαγράψετε τον λογαριασμό μόλις οριστεί να λήξει.",
  goBilling: "Μετάβαση στη Χρέωση",
  blockedAdmin:
    "Είστε ο μόνος διαχειριστής της κοινότητας «{title}», που έχει ακόμη μέλη. Ορίστε πρώτα κάποιο μέλος διαχειριστή, ώστε η κοινότητα να μη μείνει χωρίς.",
  goMembers: "Άνοιγμα μελών",
  deleteFail: "Κάτι πήγε στραβά. Δοκιμάστε ξανά.",
  deletedTitle: "Ο λογαριασμός σας διαγράφηκε",
  deletedBody:
    "Διαγράψαμε το προφίλ και τη σύνδεσή σας. Ευχαριστούμε που χρησιμοποιήσατε το Community Vote.",
  home: "Επιστροφή στην αρχική",
  adminsTitle: "Διαχειριστές",
  adminsLead:
    "Οι διαχειριστές δημιουργούν και κλείνουν ψηφοφορίες, εγκρίνουν μέλη και στέλνουν προσκλήσεις.",
  you: "Εσείς",
  adminBadge: "Διαχειριστής",
  makeAdmin: "Ορισμός ως διαχειριστή",
  confirmTitle: "Να γίνει ο/η {name} διαχειριστής;",
  confirmBody:
    "Θα μπορεί να δημιουργεί και να κλείνει ψηφοφορίες, να εγκρίνει και να απορρίπτει μέλη και να στέλνει προσκλήσεις, όπως εσείς. Μπορείτε να αφαιρέσετε τα δικαιώματα αργότερα από αυτή τη σελίδα.",
  confirmPlan:
    "Οι ψηφοφορίες της κοινότητας καλύπτονται από το μεγαλύτερο πλάνο μεταξύ των διαχειριστών της.",
  confirm: "Ορισμός ως διαχειριστή",
  cancel: "Ακύρωση",
  saving: "Αποθήκευση…",
  promoteFail: "Δεν ορίστηκε ως διαχειριστής. Δοκιμάστε ξανά.",
  removeAdmin: "Αφαίρεση διαχειριστή",
  removeTitle: "Να αφαιρεθούν τα δικαιώματα διαχειριστή από τον/την {name};",
  removeBody:
    "Παραμένει μέλος και μπορεί να ψηφίζει. Δεν θα μπορεί πλέον να δημιουργεί ή να κλείνει ψηφοφορίες, να εγκρίνει μέλη ή να στέλνει προσκλήσεις.",
  removeConfirm: "Αφαίρεση δικαιωμάτων",
  removing: "Αφαίρεση…",
  removeFail: "Δεν αφαιρέθηκαν τα δικαιώματα διαχειριστή. Δοκιμάστε ξανά.",
};

export function accountCopy(locale: Locale): AccountCopy {
  return locale === "el" ? el : en;
}
