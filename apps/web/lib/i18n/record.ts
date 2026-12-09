import type { Locale } from "./config";

/** Copy for the printable election record (admin page and public sample). */
export type RecordCopy = {
  eyebrow: string;
  sampleBadge: string;
  sampleNote: string;
  recordId: string;
  details: string;
  created: string;
  by: string;
  period: string;
  closed: string;
  closedEarlyBy: string;
  closedBy: string;
  closedAuto: string;
  turnout: string;
  eligible: string;
  eligibleNote: string;
  eligibleNoteNow: string;
  voted: string;
  turnoutPct: string;
  results: string;
  questionN: string;
  option: string;
  votes: string;
  share: string;
  ballots: string;
  mostVotes: string;
  tie: string;
  noVotes: string;
  activity: string;
  activityEmpty: string;
  actions: Record<string, string>;
  howTitle: string;
  how: string[];
  verify: string;
  generatedBefore: string;
  generatedAfter: string;
  legal: string;
  print: string;
  back: string;
  open: string;
  notClosed: string;
  loadFailed: string;
  sampleTitle: string;
  sampleDesc: string;
  sampleLead: string;
};

const en: RecordCopy = {
  eyebrow: "Election record",
  sampleBadge: "Sample",
  sampleNote:
    "An example with made-up data. Admins get the same record for every vote once it closes, ready to print or save as PDF.",
  recordId: "Record ID",
  details: "Details",
  created: "Created",
  by: "by {name}",
  period: "Voting period (scheduled)",
  closed: "Voting closed",
  closedEarlyBy: "Closed early by {name}",
  closedBy: "Closed by {name}",
  closedAuto: "Closed automatically at the scheduled end",
  turnout: "Turnout",
  eligible: "Members who could vote",
  eligibleNote: "Approved members when voting closed.",
  eligibleNoteNow:
    "Approved members today. This vote closed before the app kept the count at closing time.",
  voted: "Members who voted",
  turnoutPct: "Turnout",
  results: "Results",
  questionN: "Question {n}",
  option: "Option",
  votes: "Votes",
  share: "Share",
  ballots: "Ballots counted",
  mostVotes: "Most votes",
  tie: "Tie for the most votes.",
  noVotes: "No votes were cast.",
  activity: "Activity",
  activityEmpty: "No admin actions were logged for this vote.",
  actions: {
    "election.created": "Vote created",
    "election.updated": "Vote edited",
    "election.closed": "Voting closed by an admin",
  },
  howTitle: "How this vote was run",
  how: [
    "Only members approved by a community admin could vote.",
    "Each member had one ballot, which could not be changed once cast.",
    "Ballots are secret: the system records that a member voted, never what they chose. This record contains totals only.",
  ],
  verify: "Members can check these results at",
  generatedBefore: "Generated",
  generatedAfter: "by Community Vote.",
  legal:
    "Whether this vote counts as a formal decision depends on your bylaws and local rules.",
  print: "Print or save as PDF",
  back: "Back to results",
  open: "Election record",
  notClosed: "The record is available once voting has closed.",
  loadFailed: "Couldn't load the record. Please try again.",
  sampleTitle: "Sample election record",
  sampleDesc:
    "What a board gets when a Community Vote election closes: results, turnout, dates and an activity log, ready to print or save as PDF.",
  sampleLead:
    "When a vote closes, the admin gets a record like this one to print or save as PDF and keep with the minutes.",
};

const el: RecordCopy = {
  eyebrow: "Πρακτικό ψηφοφορίας",
  sampleBadge: "Δείγμα",
  sampleNote:
    "Παράδειγμα με φανταστικά στοιχεία. Οι διαχειριστές παίρνουν το ίδιο πρακτικό για κάθε ψηφοφορία μόλις κλείσει, έτοιμο για εκτύπωση ή PDF.",
  recordId: "Κωδικός πρακτικού",
  details: "Στοιχεία",
  created: "Δημιουργία",
  by: "από {name}",
  period: "Διάρκεια ψηφοφορίας (προγραμματισμένη)",
  closed: "Λήξη ψηφοφορίας",
  closedEarlyBy: "Έκλεισε νωρίτερα από {name}",
  closedBy: "Έκλεισε από {name}",
  closedAuto: "Έκλεισε αυτόματα στην προγραμματισμένη λήξη",
  turnout: "Συμμετοχή",
  eligible: "Μέλη με δικαίωμα ψήφου",
  eligibleNote: "Εγκεκριμένα μέλη τη στιγμή της λήξης.",
  eligibleNoteNow:
    "Εγκεκριμένα μέλη σήμερα. Η ψηφοφορία έκλεισε πριν η εφαρμογή αρχίσει να κρατά τον αριθμό κατά τη λήξη.",
  voted: "Μέλη που ψήφισαν",
  turnoutPct: "Ποσοστό συμμετοχής",
  results: "Αποτελέσματα",
  questionN: "Ερώτηση {n}",
  option: "Επιλογή",
  votes: "Ψήφοι",
  share: "Ποσοστό",
  ballots: "Ψηφοδέλτια που μετρήθηκαν",
  mostVotes: "Περισσότερες ψήφοι",
  tie: "Ισοψηφία στην πρώτη θέση.",
  noVotes: "Δεν δόθηκαν ψήφοι.",
  activity: "Ιστορικό ενεργειών",
  activityEmpty:
    "Δεν καταγράφηκαν ενέργειες διαχειριστή για αυτή την ψηφοφορία.",
  actions: {
    "election.created": "Δημιουργία ψηφοφορίας",
    "election.updated": "Επεξεργασία ψηφοφορίας",
    "election.closed": "Κλείσιμο από διαχειριστή",
  },
  howTitle: "Πώς διεξήχθη η ψηφοφορία",
  how: [
    "Ψήφιζαν μόνο μέλη που ενέκρινε διαχειριστής της κοινότητας.",
    "Κάθε μέλος είχε ένα ψηφοδέλτιο, που δεν άλλαζε μετά την υποβολή.",
    "Τα ψηφοδέλτια είναι μυστικά: το σύστημα καταγράφει ότι ένα μέλος ψήφισε, ποτέ τι επέλεξε. Το πρακτικό περιέχει μόνο σύνολα.",
  ],
  verify: "Τα μέλη μπορούν να ελέγξουν τα αποτελέσματα στο",
  generatedBefore: "Δημιουργήθηκε",
  generatedAfter: "από το Community Vote.",
  legal:
    "Αν η ψηφοφορία μετρά ως επίσημη απόφαση εξαρτάται από τον κανονισμό σας και τους ισχύοντες κανόνες.",
  print: "Εκτύπωση ή αποθήκευση PDF",
  back: "Πίσω στα αποτελέσματα",
  open: "Πρακτικό ψηφοφορίας",
  notClosed: "Το πρακτικό είναι διαθέσιμο όταν κλείσει η ψηφοφορία.",
  loadFailed: "Δεν φορτώθηκε το πρακτικό. Δοκιμάστε ξανά.",
  sampleTitle: "Δείγμα πρακτικού ψηφοφορίας",
  sampleDesc:
    "Τι παίρνει η διαχείριση όταν κλείνει μια ψηφοφορία στο Community Vote: αποτελέσματα, συμμετοχή, ημερομηνίες και ιστορικό ενεργειών, έτοιμα για εκτύπωση ή PDF.",
  sampleLead:
    "Όταν κλείνει μια ψηφοφορία, ο διαχειριστής παίρνει ένα πρακτικό σαν αυτό για να το εκτυπώσει ή να το αποθηκεύσει ως PDF μαζί με τα πρακτικά της συνέλευσης.",
};

export function recordCopy(locale: Locale): RecordCopy {
  return locale === "el" ? el : en;
}
