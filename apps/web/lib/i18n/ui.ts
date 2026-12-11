export function fill(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ""));
}

export type UiMessages = {
  pendingTitle: string;
  pendingBody: string;
  confirmEyebrow: string;
  confirmTitle: string;
  confirmLead: string;
  confirmCta: string;
  confirming: string;
  confirmedEyebrow: string;
  confirmedTitle: string;
  confirmedLead: string;
  confirmedNote: string;
  confirmFailEyebrow: string;
  confirmFailTitle: string;
  confirmFailNote: string;
  confirmFailLogin: string;
  confirmIncomplete: string;
  unconfirmedTitle: string;
  unconfirmedBody: string;
  unconfirmedSent: string;
  unconfirmedSend: string;
  unconfirmedSending: string;
  forgotLink: string;
  forgotEyebrow: string;
  forgotTitle: string;
  forgotLead: string;
  forgotSubmit: string;
  forgotSending: string;
  forgotSent: string;
  forgotBack: string;
  resetEyebrow: string;
  resetTitle: string;
  resetLead: string;
  resetNewPassword: string;
  resetRepeatPassword: string;
  resetMismatch: string;
  resetSubmit: string;
  resetSaving: string;
  resetDoneEyebrow: string;
  resetDoneTitle: string;
  resetDoneLead: string;
  resetInvalid: string;
  resetIncomplete: string;
  resetFail: string;
  resetRequestNew: string;
  passwordTooLong: string;
  inviteEyebrow: string;
  inviteJoin: string;
  inviteLead: string;
  inviteAlready: string;
  inviteOpen: string;
  inviteWaiting: string;
  inviteBack: string;
  inviteCreate: string;
  inviteHaveAccount: string;
  inviteThisCommunity: string;
  inviteRequest: string;
  welcomeHi: string;
  welcomeBody: string;
  welcomeThanks: string;
  welcomeSlow: string;
  welcomeActivating: string;
  welcomeMoment: string;
  welcomeCommunities: string;
  welcomeBilling: string;
  adminLoginTitle: string;
  adminLoginLead: string;
  adminLoginNote: string;
  officialBallot: string;
  votingOpen: string;
  opensSoon: string;
  votingClosed: string;
  opens: string;
  closes: string;
  closed: string;
  questionN: string;
  markOne: string;
  choice: string;
  choices: string;
  ballotOptions: string;
  voteRecorded: string;
  ballotCounted: string;
  notOpenYet: string;
  electionClosed: string;
  voteFrom: string;
  endedSo: string;
  casting: string;
  castFor: string;
  castBallot: string;
  answerEvery: string;
  oneBallot: string;
  whyChoose: string;
  hiBallot: string;
  voteFail: string;
  thanksVoted: string;
  ballotRecorded: string;
  alreadyVoted: string;
  alreadyVotedBody: string;
  inviteExpired: string;
  inviteExpiredBody: string;
  notStarted: string;
  notStartedBody: string;
  invalidLink: string;
  invalidLinkBody: string;
  cantLoad: string;
  tryMinute: string;
  resultsInvalid: string;
  resultsInvalidBody: string;
  completed: string;
  timelineEyebrow: string;
  timelineLead: string;
  openNow: string;
  upcoming: string;
  completedStat: string;
  ballotsCast: string;
  votingOpenNow: string;
  votedOf: string;
  ballot: string;
  ballots: string;
  openUntil: string;
  openBallot: string;
  youVoted: string;
  youVotedFor: string;
  shareResults: string;
  adminResults: string;
  ballotLabel: string;
  tie: string;
  winner: string;
  outcome: string;
  questionsN: string;
  noVotesCast: string;
  fullResults: string;
  scheduled: string;
  edit: string;
  opensCloses: string;
  noActive: string;
  noActiveBody: string;
  noPast: string;
  noPastBody: string;
  earlier: string;
  overview: string;
  overviewLead: string;
  activeVotes: string;
  pastVotes: string;
  pendingMembers: string;
  recentElections: string;
  allElections: string;
  waitingApproval: string;
  allMembers: string;
  moreN: string;
  nobodyWaiting: string;
  workspace: string;
  electionsTitle: string;
  electionsLead: string;
  membersTitle: string;
  membersLead: string;
  /** membersLead for exactly one member. */
  membersLeadOne: string;
  membersLeadPending: string;
  electionsTotal: string;
  noElections: string;
  noElectionsBody: string;
  electionN: string;
  option: string;
  options: string;
  vote: string;
  votes: string;
  noMembers: string;
  approve: string;
  reject: string;
  seePlans: string;
  statusDraft: string;
  statusLive: string;
  statusClosed: string;
  statusApproved: string;
  statusPending: string;
  statusRejected: string;
  shellOverview: string;
  shellElections: string;
  shellMembers: string;
  shellVoteLog: string;
  shellTimeline: string;
  shellAllCommunities: string;
  shellWorkspace: string;
  shellCommunity: string;
  shellAccount: string;
  shellAdmin: string;
  openMenu: string;
  closeMenu: string;
  createElection: string;
  createElectionLead: string;
  pricingEyebrow: string;
  pricingTitle: string;
  pricingAccent: string;
  pricingLead: string;
  pricingLegal: string;
  monthly: string;
  yearly: string;
  billingPeriod: string;
  startFree: string;
  openCommunities: string;
  createToSubscribe: string;
  changeInBilling: string;
  subscribe: string;
  openingCheckout: string;
  yourPlan: string;
  popular: string;
  /** The Free plan's price, in words. */
  priceFree: string;
  priceUnavailable: string;
  loadingPrice: string;
  paymentsOff: string;
  pricesFail: string;
  pricesTax: string;
  checkoutProblem: string;
  checkoutFail: string;
  planFull: string;
  onPlan: string;
  planFullBody: string;
  planFullDraft: string;
  keepEditing: string;
  limitVotersTitle: string;
  limitVotersBody: string;
  limitTooBig: string;
  payOnceTitle: string;
  payOnceBody: string;
  payOnceButton: string;
  payOnceButtonNoPrice: string;
  payOnceWaiting: string;
  payOnceSlow: string;
  runningVoteFull: string;
  pricingPerVoteTitle: string;
  pricingPerVoteBody: string;
  pricingPerVoteLine: string;
  howVoteRuns: string;
  peopleAsk: string;
  startNext: string;
  startNextBody: string;
  alsoFor: string;
  home: string;
  seePricing: string;
  freeDesc: string;
  proDesc: string;
  businessDesc: string;
  freeFeat: string[];
  proFeat: string[];
  businessFeat: string[];
  slotOne: string;
  slotMany: string;
  resultsAnonymous: string;
  backCommunity: string;
  voteLogTitle: string;
  voteLogLead: string;
  recentVotes: string;
  noVotesYet: string;
  noVotesBody: string;
  votedBadge: string;
  voter: string;
  electionCol: string;
  timeCol: string;
  copyLink: string;
  linkCopied: string;
  createElectionBtn: string;
  perYear: string;
  backDashboard: string;
  editElection: string;
  resultsHidden: string;
  draftNotice: string;
  electionDetails: string;
  community: string;
  votingType: string;
  oneChoicePer: string;
  singleChoice: string;
  votesAnonymous: string;
  results: string;
  finalResults: string;
  copyResultsLink: string;
  totalVotes: string;
  winnerShare: string;
  questionsWord: string;
  optionsWord: string;
  votedOfShort: string;
  memberVoted: string;
  membersVoted: string;
  votedCol: string;
  eligibleCol: string;
  loading: string;
  turnoutLabel: string;
  leftCol: string;
  ofN: string;
  closeVoting: string;
  noResults: string;
  resultsAppear: string;
  optionN: string;
  optionName: string;
  removeOptionN: string;
  empty: string;
  name: string;
  namePh: string;
  descOptional: string;
  descOptionPh: string;
  whyVoteOptional: string;
  whyVotePh: string;
  electionTitle: string;
  electionTitlePh: string;
  electionDescPh: string;
  addCandidate: string;
  hideExtra: string;
  hideExtraHint: string;
  answerOptions: string;
  answerOptionsHint: string;
  questionLabel: string;
  questionHint: string;
  questionExample: string;
  optionDetails: string;
  optionDetailsHint: string;
  moreSettings: string;
  fewerSettings: string;
  yesNoQuick: string;
  writeModeTab: string;
  fieldsModeTab: string;
  aiLead: string;
  aiHello: string;
  aiStartYesNo: string;
  aiStartOptions: string;
  aiStartPerson: string;
  aiStartDate: string;
  aiPlaceholder: string;
  aiSend: string;
  aiWriting: string;
  aiPrivacy: string;
  aiOpenFor: string;
  aiOnCreate: string;
  aiCreate: string;
  aiEdit: string;
  aiByHand: string;
  aiBack: string;
  aiLimit: string;
  aiTooLong: string;
  aiFailed: string;
  helpOpen: string;
  helpTitle: string;
  helpHello: string;
  helpMessage: string;
  helpEmpty: string;
  helpSend: string;
  helpSending: string;
  helpSent: string;
  helpFailed: string;
  ballotTextLabel: string;
  ballotTextHint: string;
  ballotTextPlaceholder: string;
  exampleYesNo: string;
  exampleYesNoText: string;
  exampleMany: string;
  exampleManyText: string;
  previewHeading: string;
  previewEmpty: string;
  autoYesNoNote: string;
  warnOneAnswer: string;
  warnDuplicate: string;
  moreSettingsHintText: string;
  exampleReplaceConfirm: string;
  yesWord: string;
  noWord: string;
  votingLength: string;
  removeQuestion: string;
  questionDeciding: string;
  addOption: string;
  addQuestion: string;
  saving: string;
  saveElection: string;
  updateElection: string;
  candidates: string;
  candidateN: string;
  removeCandidateN: string;
  inviteMembers: string;
  shareLink: string;
  inviteLink: string;
  copied: string;
  copy: string;
  inviteLinkHelp: string;
  emailAddresses: string;
  sendInvitation: string;
  invitationSent: string;
  invitationsSent: string;
  invitePendingHelp: string;
  notSent: string;
  inviteEmailHelp: string;
  closeVotingQ: string;
  closeVotingBody: string;
  yesClose: string;
  closing: string;
  whenStart: string;
  openNowHint: string;
  schedule: string;
  scheduleHint: string;
  starts: string;
  rightNow: string;
  whenYouSave: string;
  ends: string;
  openFor: string;
  endAfterStart: string;
  hours6: string;
  day1: string;
  days3: string;
  week1: string;
  weeks2: string;
  dayWord: string;
  daysWord: string;
  pastClosed: string;
  startPast: string;
  opensOnSave: string;
  nobodyBefore: string;
  afterLinks: string;
  prevMonth: string;
  nextMonth: string;
  hour: string;
  minute: string;
  done: string;
  weekdays: string[];
  finalBallot: string;
  noProfile: string;
  candidateInfo: string;
  loadingOption: string;
  whyElected: string;
  whyPrepared: string;
  candidateBio: string;
  legalEyebrow: string;
  lastUpdated: string;
  questionsWrite: string;
  closeModal: string;
  closeAria: string;
  cookiePrefs: string;
  invalidEmail: string;
  passwordRequired: string;
  passwordMin: string;
  passwordMax: string;
  invalidLogin: string;
  nameRequired: string;
  candidateNameRequired: string;
  electionTitleRequired: string;
  startRequired: string;
  endRequired: string;
  minTwoOptions: string;
  eachQuestionTwo: string;
  addElectionFailed: string;
  electionScheduled: string;
  electionSavedClosed: string;
  electionLive: string;
  updateFailed: string;
  updatedOk: string;
  pickOption: string;
  voteFailRetry: string;
  enterEmail: string;
  inviteFail: string;
  missingElection: string;
  closeFailed: string;
  votingClosedMsg: string;
  voterIdRequired: string;
  memberUpdateFail: string;
  confirmInvalid: string;
  confirmFail: string;
  fetchElectionsFail: string;
  fetchResultsFail: string;
  fetchElectionFail: string;
  invalidStart: string;
  invalidEnd: string;
  auditTrail: string;
  ipCol: string;
  deviceCol: string;
  acceptedCol: string;
  reasonCol: string;
  acceptedVote: string;
  rejectedVote: string;
  electionNotFound: string;
  electionNotFoundBody: string;
  planLimitFallback: string;
  copyResultsPrompt: string;
  talkToUs: string;
  members250plus: string;
  poweredBy: string;
  ogPricingTitle: string;
  ogPricingSubtitle: string;
  ogDefaultTitle: string;
  ogDefaultSubtitle: string;
  yourBallot: string;
  welcomePageTitle: string;
  pendingPageTitle: string;
  errorPrefix: string;
};

export function electionStatusLabel(t: UiMessages, status: string) {
  if (status === "DRAFT") return t.statusDraft;
  if (status === "LIVE" || status === "ACTIVE") return t.statusLive;
  if (status === "CLOSED") return t.statusClosed;
  return status;
}

export function memberStatusLabel(t: UiMessages, status: string) {
  if (status === "APPROVED") return t.statusApproved;
  if (status === "PENDING") return t.statusPending;
  if (status === "REJECTED") return t.statusRejected;
  return status;
}

export const uiEn: UiMessages = {
  pendingTitle: "Account waiting for approval",
  pendingBody:
    "Your account is currently awaiting administrator review. You will be able to log in as soon as it gets approved.",
  confirmEyebrow: "Confirm your email",
  confirmTitle: "Confirming your email…",
  confirmLead: "This only takes a moment. You can log in right after.",
  confirmCta: "Confirm my email",
  confirming: "Confirming…",
  confirmedEyebrow: "Email confirmed",
  confirmedTitle: "You're all set.",
  confirmedLead: "Your email address is confirmed. You can log in now.",
  confirmedNote:
    "If you asked to join a community, an admin still has to approve you before you can vote.",
  confirmFailEyebrow: "Confirmation failed",
  confirmFailTitle: "This link didn't work.",
  confirmFailNote:
    "Already confirmed? Just log in. Otherwise log in and we'll offer to send you a new email.",
  confirmFailLogin: "Go to login",
  confirmIncomplete:
    "This confirmation link is incomplete. Please use the button from the email.",
  unconfirmedTitle: "Please confirm your email first.",
  unconfirmedBody:
    "We sent a confirmation link to {email}. Check your inbox (and spam folder), then log in again.",
  unconfirmedSent:
    "If this account still needs confirmation, a new email is on its way.",
  unconfirmedSend: "Send a new confirmation email",
  unconfirmedSending: "Sending…",
  forgotLink: "Forgot password?",
  forgotEyebrow: "Reset password",
  forgotTitle: "Forgot your password?",
  forgotLead: "Enter the email you signed up with and we'll send you a link to choose a new password.",
  forgotSubmit: "Send reset link",
  forgotSending: "Sending…",
  forgotSent: "If an account exists for {email}, a reset link is on its way. Check your inbox (and spam folder).",
  forgotBack: "Back to login",
  resetEyebrow: "Reset password",
  resetTitle: "Choose a new password.",
  resetLead: "Use at least 8 characters. You'll be logged out everywhere else.",
  resetNewPassword: "New password",
  resetRepeatPassword: "Repeat new password",
  resetMismatch: "Passwords don't match",
  resetSubmit: "Save new password",
  resetSaving: "Saving…",
  resetDoneEyebrow: "Password changed",
  resetDoneTitle: "Your new password is set.",
  resetDoneLead: "You can log in with it now.",
  resetInvalid: "This reset link is invalid, already used, or has expired. Ask for a new one.",
  resetIncomplete: "This reset link is incomplete. Please use the button from the email.",
  resetFail: "We couldn't change your password. Please ask for a new link and try again.",
  resetRequestNew: "Send me a new link",
  passwordTooLong: "Password is too long (at most 72 characters)",
  inviteEyebrow: "Invite",
  inviteJoin: "Join {title}",
  inviteLead: "An admin still has to approve you before you can vote here.",
  inviteAlready: "You are already a member of this community.",
  inviteOpen: "Open community",
  inviteWaiting: "Your request is waiting for an admin to approve it.",
  inviteBack: "Back to my communities",
  inviteCreate: "Create an account",
  inviteHaveAccount: "I already have an account",
  inviteThisCommunity: "this community",
  inviteRequest: "Request to join {title}",
  welcomeHi: "Welcome to {plan}.",
  welcomeBody:
    "Thank you! Your plan is active. The new limits apply to every community you run.",
  welcomeThanks: "Thank you!",
  welcomeSlow:
    "Your payment is taking a little longer to confirm. Your plan will update on its own; you can check the billing page in a minute.",
  welcomeActivating: "Activating your plan…",
  welcomeMoment: "This only takes a moment.",
  welcomeCommunities: "Go to my communities",
  welcomeBilling: "View billing",
  adminLoginTitle: "Admin login",
  adminLoginLead: "Separate protected admin area.",
  adminLoginNote:
    "This link should not be shown in the public voter navigation.",
  officialBallot: "Official ballot",
  votingOpen: "Voting open",
  opensSoon: "Opens soon",
  votingClosed: "Voting closed",
  opens: "Opens",
  closes: "Closes",
  closed: "Closed",
  questionN: "Question {n}",
  markOne: "Mark one option",
  choice: "choice",
  choices: "choices",
  ballotOptions: "Ballot options",
  voteRecorded: "Vote recorded",
  ballotCounted: "Your ballot has been counted. Ballots can't be changed.",
  notOpenYet: "Voting hasn't opened yet.",
  electionClosed: "Voting on this election is closed.",
  voteFrom: "You can vote from",
  endedSo: "It ended {date}, so ballots can no longer be cast.",
  casting: "Casting ballot…",
  castFor: "Cast ballot for “{name}”",
  castBallot: "Cast ballot",
  answerEvery: "Answer every question to vote",
  oneBallot:
    "One ballot per member — final once cast. The audit trail records that you voted, when, and from which device.",
  whyChoose: "Why choose this",
  hiBallot: "Hi {name}, this ballot is for you.",
  voteFail: "Your vote could not be recorded.",
  thanksVoted: "Thank you, your vote is in.",
  ballotRecorded:
    "Your ballot for “{title}” was recorded. This link can't be used again.",
  alreadyVoted: "You have already voted.",
  alreadyVotedBody:
    "Your ballot{forTitle} was recorded. Ballots can't be changed, and this link can't be used again.",
  inviteExpired: "This invitation has expired.",
  inviteExpiredBody: "Voting{onTitle} is closed, so this link no longer works.",
  notStarted: "Voting hasn't opened yet.",
  notStartedBody: "Come back to this link once the vote starts.",
  invalidLink: "This link isn't valid.",
  invalidLinkBody:
    "It may have been copied incompletely. Open the link from your latest invitation email.",
  cantLoad: "We can't load this ballot right now.",
  tryMinute: "Please try the link again in a minute.",
  resultsInvalid: "This results link isn't valid.",
  resultsInvalidBody:
    "Voting may still be open, or the link was copied incompletely.",
  completed: "Completed",
  timelineEyebrow: "Community timeline",
  timelineLead:
    "Everything this community has voted on: what is open now, and the history of past decisions.",
  openNow: "Open now",
  upcoming: "Upcoming",
  completedStat: "Completed",
  ballotsCast: "Ballots cast",
  votingOpenNow: "Voting open now",
  votedOf: "{voted} of {eligible} voted",
  ballot: "ballot",
  ballots: "ballots",
  openUntil: "Open until",
  openBallot: "Open your ballot →",
  youVoted: "You voted",
  youVotedFor: "You voted: {name}",
  shareResults: "Share results",
  adminResults: "Admin results",
  ballotLabel: "Ballot",
  tie: "Tie",
  winner: "Winner",
  outcome: "Outcome",
  questionsN: "{n} questions",
  noVotesCast: "No votes were cast",
  fullResults: "Full results",
  scheduled: "Scheduled",
  edit: "Edit",
  opensCloses: "Opens {start} · closes {end}. Nobody can vote before then.",
  noActive: "No active voting right now",
  noActiveBody:
    "When an election goes live, its ballot appears here at the top of the timeline.",
  noPast: "No past votes yet",
  noPastBody:
    "Finished elections and their results will build up here over time.",
  earlier: "Earlier",
  overview: "Overview",
  overviewLead: "What is happening in your community right now.",
  activeVotes: "Active votes",
  pastVotes: "Past votes",
  pendingMembers: "Pending members",
  recentElections: "Recent elections",
  allElections: "All elections",
  waitingApproval: "Waiting for approval",
  allMembers: "All members",
  moreN: "+{n} more",
  nobodyWaiting: "Nobody is waiting. New join requests will show up here.",
  workspace: "Workspace",
  electionsTitle: "Elections",
  electionsLead:
    "Create votes, follow the ones that are live, and open results of finished ones.",
  membersTitle: "Members",
  membersLead: "{n} members",
  membersLeadOne: "{n} member",
  membersLeadPending: "{n} members · {pending} waiting for your approval",
  electionsTotal: "{n} total",
  noElections: "No elections yet",
  noElectionsBody: "Create your first election to get started.",
  electionN: "Election {n}",
  option: "option",
  options: "options",
  vote: "vote",
  votes: "votes",
  noMembers: "No members in this community yet.",
  approve: "Approve",
  reject: "Reject",
  seePlans: "See plans",
  statusDraft: "Draft",
  statusLive: "Live",
  statusClosed: "Closed",
  statusApproved: "Approved",
  statusPending: "Pending",
  statusRejected: "Rejected",
  shellOverview: "Overview",
  shellElections: "Elections",
  shellMembers: "Members",
  shellVoteLog: "Vote log",
  shellTimeline: "Community timeline",
  shellAllCommunities: "All communities",
  shellWorkspace: "Workspace",
  shellCommunity: "Community",
  shellAccount: "Account",
  shellAdmin: "Admin workspace",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  createElection: "Create new election",
  createElectionLead: "Ask a question, add the options, pick how long it runs.",
  pricingEyebrow: "Pricing",
  pricingTitle: "One plan for",
  pricingAccent: "every vote",
  pricingLead: "Start free. Upgrade when your group grows. Cancel any time.",
  pricingLegal:
    "Payments are handled by Paddle, our merchant of record. Prices may include taxes. Cancel any time. See our",
  monthly: "Monthly",
  yearly: "Yearly",
  billingPeriod: "Billing period",
  startFree: "Start for free",
  openCommunities: "Open my communities",
  createToSubscribe: "Create account to subscribe",
  changeInBilling: "Change plan in billing",
  subscribe: "Subscribe",
  openingCheckout: "Opening checkout…",
  yourPlan: "Your plan",
  popular: "Popular",
  priceFree: "Free",
  priceUnavailable: "Price unavailable",
  loadingPrice: "Loading price",
  paymentsOff: "Online payments are not available yet.",
  pricesFail: "We couldn't load prices right now. Please refresh the page.",
  pricesTax:
    "Prices are shown for your location and include any taxes that apply.",
  checkoutProblem: "The checkout hit a problem. Please try again.",
  checkoutFail: "We couldn't open the checkout. Please try again.",
  planFull: "This plan is full",
  onPlan: "You're on the {plan} plan.",
  planFullBody:
    "The {plan} plan includes {slots}. Close the current vote, or upgrade to run another one.",
  planFullDraft:
    "Your draft stays on this tab. Open plans in a new tab, buy a plan, then come back and press Save again.",
  keepEditing: "Keep editing",
  limitVotersTitle: "This vote is bigger than your plan",
  limitVotersBody: "This vote has {voters} voters. The {plan} plan covers votes with up to {cap}.",
  limitTooBig: "Votes with more than 250 voters need a custom plan. Write to us and we'll set it up.",
  payOnceTitle: "Pay once for this vote",
  payOnceBody: "Up to {n} voters. No subscription: you pay once and this vote is covered.",
  payOnceButton: "Pay {price}",
  payOnceButtonNoPrice: "Pay for this vote",
  payOnceWaiting: "Confirming the payment…",
  payOnceSlow: "Payment received. It can take a minute to show up: press Save again shortly.",
  runningVoteFull: "“{title}” is set up for up to {voters} voters and is full. Approve this member after it ends, or upgrade your plan.",
  pricingPerVoteTitle: "Vote only now and then? Pay per vote",
  pricingPerVoteBody: "No subscription. When a vote is bigger than your plan, you pay once for that vote while setting it up.",
  pricingPerVoteLine: "One vote, up to {n} voters",
  howVoteRuns: "How a vote runs",
  peopleAsk: "Questions people ask",
  startNext: "Start the next vote free",
  startNextBody:
    "No card for the Free plan. Upgrade only when the group outgrows it.",
  alsoFor: "Also for",
  home: "Home",
  seePricing: "See pricing",
  freeDesc: "For a small group getting started.",
  proDesc: "For clubs and communities that vote regularly.",
  businessDesc: "For larger organisations.",
  freeFeat: [
    "Unlimited members",
    "Votes with up to 15 voters",
    "1 active election at a time",
    "Email invites",
    "Basic results",
    "Secret ballots",
    "Election record to print or save as PDF",
  ],
  proFeat: [
    "Everything in Free",
    "Votes with up to 50 voters",
    "Unlimited elections",
  ],
  businessFeat: [
    "Everything in Pro",
    "Votes with up to 250 voters",
    "Unlimited elections",
    "Priority support",
  ],
  slotOne: "1 active election at a time",
  slotMany: "{n} active elections at a time",
  resultsAnonymous:
    "Ballots are secret. This page shows the count, never how anyone voted.",
  backCommunity: "Back to community",
  voteLogTitle: "Vote log",
  voteLogLead:
    "Who has voted, and when. Ballots are secret: the choice behind each vote is never shown to anyone.",
  recentVotes: "Recent votes",
  noVotesYet: "No votes yet",
  noVotesBody: "Votes will appear here once members start voting.",
  votedBadge: "Voted",
  voter: "Voter",
  electionCol: "Election",
  timeCol: "Time",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  createElectionBtn: "Create election",
  perYear: "per year",
  backDashboard: "Back to dashboard",
  editElection: "Edit election",
  resultsHidden:
    "Results stay hidden while voting is live. Close voting to publish them.",
  draftNotice:
    "This election is still a draft. Publish it when ready for voters.",
  electionDetails: "Election details",
  community: "Community",
  votingType: "Voting type",
  oneChoicePer: "One choice per question",
  singleChoice: "Single choice",
  votesAnonymous:
    "Secret ballot — the system records that a member voted, never which option they picked. Ballots are stored without the voter's name.",
  results: "Results",
  finalResults: "Final results for this election",
  copyResultsLink: "Copy results link",
  totalVotes: "Total votes",
  winnerShare: "Winner share",
  questionsWord: "Questions",
  optionsWord: "Options",
  votedOfShort: "{voted} of {eligible} voted",
  memberVoted: "member has voted",
  membersVoted: "members have voted",
  votedCol: "Voted",
  eligibleCol: "Eligible",
  loading: "Loading…",
  turnoutLabel: "Turnout",
  leftCol: "Left",
  ofN: "of {n}",
  closeVoting: "Close voting",
  noResults: "No results yet",
  resultsAppear: "Results appear after votes are cast.",
  optionN: "Option {n}",
  optionName: "Option {n} name",
  removeOptionN: "Remove option {n}",
  empty: "Empty",
  name: "Name",
  namePh: "Yes, No, a person, a company…",
  descOptional: "Description (optional)",
  descOptionPh: "Short bio or option description",
  whyVoteOptional: "Why vote for this option (optional)",
  whyVotePh: "Why should voters choose this option?",
  electionTitle: "Election title",
  electionTitlePh: "Community President 2026",
  electionDescPh: "Describe the election in a few sentences",
  addCandidate: "Add answer",
  hideExtra: "I don't want to fill the extra fields — just hide them.",
  hideExtraHint: "Description and why-vote stay optional. Name is enough.",
  answerOptions: "Answers to choose from",
  answerOptionsHint: "Each member picks one. Add at least two.",
  questionLabel: "What are you asking?",
  questionHint: "Write it as a question, the way members will read it.",
  questionExample: "Should we install new cameras at the entrance?",
  optionDetails: "Add a short description to each answer",
  optionDetailsHint:
    "Optional: a line of detail and a reason, shown to members next to the answer.",
  moreSettings: "More settings",
  fewerSettings: "Fewer settings",
  yesNoQuick: "Just Yes / No",
  writeModeTab: "Write it out",
  fieldsModeTab: "Field by field",
  aiLead: "Chat with CommunityVoteAI. It writes the ballot, you check it and create the vote.",
  aiHello: "Hi, I'm CommunityVoteAI and I'll help you set up a vote. What should your members decide? Write it in your own words, or pick one to start.",
  aiStartYesNo: "A yes or no question",
  aiStartOptions: "Choose between several options",
  aiStartPerson: "Elect someone",
  aiStartDate: "Pick a date",
  aiPlaceholder: "Write to CommunityVoteAI…",
  aiSend: "Send",
  aiWriting: "Writing…",
  aiPrivacy: "CommunityVoteAI can make mistakes, so check the ballot. Leave out people's private details.",
  aiOpenFor: "Voting stays open for {length}.",
  aiOnCreate: "It opens as soon as you create it, and every approved member is emailed a personal voting link.",
  aiCreate: "Create this vote",
  aiEdit: "Edit by hand",
  aiByHand: "Use the form instead",
  aiBack: "Back to CommunityVoteAI",
  aiLimit: "You have used all of today's messages to CommunityVoteAI. Try again tomorrow, or use the form instead.",
  aiTooLong: "That is too long. Keep it under 4,000 characters.",
  aiFailed: "CommunityVoteAI isn't answering right now. Send it again in a moment, or use the form instead.",
  helpOpen: "Help",
  helpTitle: "Something not working?",
  helpHello: "Tell us what went wrong and leave your email. We'll reply there.",
  helpMessage: "What's the problem?",
  helpEmpty: "Write what went wrong.",
  helpSend: "Send",
  helpSending: "Sending…",
  helpSent: "Thank you, we've noted the problem. We'll reply to {email}.",
  helpFailed: "Your message wasn't sent. Try again in a moment, or write to {email}.",
  ballotTextLabel: "What are members voting on?",
  ballotTextHint: "Write the question on the first line and each answer on its own line below it. Leave an empty line before the next question. A question with no answers gets Yes / No.",
  ballotTextPlaceholder: "Should we install cameras at the entrance?\n\nWhich company should clean the building?\nClean Co\nShine Plus\nCaretaker Mike",
  exampleYesNo: "Example: Yes / No",
  exampleYesNoText: "Should we paint the stairwell this spring?",
  exampleMany: "Example: several questions",
  exampleManyText: "Should we install cameras at the entrance?\n\nWhich company should clean the building?\nClean Co\nShine Plus\nCaretaker Mike\n\nWhich day suits you for the next meeting?\nMonday\nWednesday\nSaturday",
  previewHeading: "How members will see it",
  previewEmpty: "Start typing and the ballot appears here.",
  autoYesNoNote: "No answers written, so members pick Yes or No.",
  warnOneAnswer: "Question {n} has only one answer. Add another one, or delete it to get Yes / No.",
  warnDuplicate: "Question {n}: “{answer}” is written twice. It is shown once.",
  moreSettingsHintText: "Schedule it for later or add a description.",
  exampleReplaceConfirm: "Replace what you wrote with the example?",
  yesWord: "Yes",
  noWord: "No",
  votingLength: "How long should voting stay open?",
  removeQuestion: "Remove question",
  questionDeciding: "What are people deciding?",
  addOption: "Add option",
  addQuestion: "Add another question",
  saving: "Saving...",
  saveElection: "Save election",
  updateElection: "Update election",
  candidates: "Candidates",
  candidateN: "Candidate {n}",
  removeCandidateN: "Remove candidate {n}",
  inviteMembers: "Invite members",
  shareLink: "Share link",
  inviteLink: "Invite link",
  copied: "Copied",
  copy: "Copy",
  inviteLinkHelp:
    "New people create an account. People who already have one log in and request to join. You approve requests under Members.",
  emailAddresses: "Email addresses",
  sendInvitation: "Send invitation",
  invitationSent: "Invitation sent",
  invitationsSent: "{n} invitations sent",
  invitePendingHelp:
    "They show up as pending under Members until you approve them.",
  notSent: "Not sent",
  inviteEmailHelp:
    "We email them a link to join this community. Separate several addresses with commas. New people register, existing accounts log in, and you approve every request under Members.",
  closeVotingQ: "Close voting?",
  closeVotingBody:
    "Are you sure you want to close voting for {title}? Results will be published and members will no longer be able to vote.",
  yesClose: "Yes, close voting",
  closing: "Closing...",
  whenStart: "When does voting start?",
  openNowHint: "Voting starts right away",
  schedule: "Schedule",
  scheduleHint: "Pick a start date",
  starts: "Starts",
  rightNow: "Right now",
  whenYouSave: "when you save",
  ends: "Ends",
  openFor: "Voting stays open for {length}",
  endAfterStart: "The end has to be after the start.",
  hours6: "6 hours",
  day1: "1 day",
  days3: "3 days",
  week1: "1 week",
  weeks2: "2 weeks",
  dayWord: "day",
  daysWord: "days",
  pastClosed:
    "Both dates are in the past, so this vote will be saved as already closed.",
  startPast: "That start is in the past, so voting opens as soon as you save.",
  opensOnSave:
    "Voting opens as soon as you save, and every approved member is emailed a personal voting link.",
  nobodyBefore:
    "Nobody can vote before {when}. Members get their personal link by email at that moment.",
  afterLinks: "After {when} the links stop working.",
  prevMonth: "Previous month",
  nextMonth: "Next month",
  hour: "Hour",
  minute: "Minute",
  done: "Done",
  weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  finalBallot: "Final ballot",
  noProfile: "No profile added yet.",
  candidateInfo: "Candidate info",
  loadingOption: "Loading option…",
  whyElected: "Why I should be elected",
  whyPrepared: "No reasoning added for this option.",
  candidateBio: "Candidate bio",
  legalEyebrow: "Legal",
  lastUpdated: "Last updated {date}",
  questionsWrite: "Questions? Write to",
  closeModal: "Close",
  closeAria: "Close modal",
  cookiePrefs: "Cookie preferences",
  invalidEmail: "Invalid email address",
  passwordRequired: "Password is required",
  passwordMin: "Password must be at least 8 characters",
  passwordMax: "Password must be less than 100 characters",
  invalidLogin: "Invalid email or password",
  nameRequired: "Name is required",
  candidateNameRequired: "Candidate name is required",
  electionTitleRequired: "Election title is required",
  startRequired: "Start date is required",
  endRequired: "End date is required",
  minTwoOptions: "Add at least two options with a name",
  eachQuestionTwo: "Each question needs at least two options",
  addElectionFailed: "Failed to add election",
  electionScheduled:
    "Election scheduled. Members get their link when it opens.",
  electionSavedClosed: "Election saved as already closed.",
  electionLive:
    "Election is live. Members are being emailed their voting links.",
  updateFailed: "Failed to update election",
  updatedOk: "Election updated successfully",
  pickOption: "Pick an option first.",
  voteFailRetry: "Your vote could not be recorded. Please try again.",
  enterEmail: "Enter at least one email address.",
  inviteFail: "Could not send the invitations. Try again.",
  missingElection: "Missing election or community.",
  closeFailed: "Failed to close voting",
  votingClosedMsg: "Voting closed",
  voterIdRequired: "Voter id is required",
  memberUpdateFail: "Could not update the member. Please try again.",
  confirmInvalid:
    "This confirmation link is invalid, already used, or has expired.",
  confirmFail: "We couldn't confirm your email. Please try again.",
  fetchElectionsFail: "Failed to fetch elections",
  fetchResultsFail: "Failed to fetch election results",
  fetchElectionFail: "Failed to fetch election",
  invalidStart: "Pick a valid start date",
  invalidEnd: "Pick a valid end date",
  auditTrail: "Audit trail (this election)",
  ipCol: "IP",
  deviceCol: "Device",
  acceptedCol: "Accepted",
  reasonCol: "Reason",
  acceptedVote: "Accepted",
  rejectedVote: "Rejected",
  electionNotFound: "Election not found",
  electionNotFoundBody: "This election does not exist or was removed.",
  planLimitFallback: "This action is not available on your current plan.",
  copyResultsPrompt: "Copy this results link",
  talkToUs: "Talk to us",
  members250plus: "250+ voters",
  poweredBy: "Private voting by",
  ogPricingTitle: "Simple pricing. Start free, upgrade when you grow.",
  ogPricingSubtitle:
    "Free, Pro and Business plans for private community votes.",
  ogDefaultTitle: "Every group deserves a vote nobody can argue with.",
  ogDefaultSubtitle: "One member, one vote. Sealed results.",
  yourBallot: "Your ballot",
  welcomePageTitle: "Welcome",
  pendingPageTitle: "Pending approval",
  errorPrefix: "Error:",
};

export const uiEl: UiMessages = {
  pendingTitle: "Ο λογαριασμός περιμένει έγκριση",
  pendingBody:
    "Ο λογαριασμός σας περιμένει έλεγχο από διαχειριστή. Θα μπορείτε να συνδεθείτε μόλις εγκριθεί.",
  confirmEyebrow: "Επιβεβαίωση email",
  confirmTitle: "Επιβεβαίωση email…",
  confirmLead: "Θα πάρει μόνο μια στιγμή. Μετά μπορείτε να συνδεθείτε.",
  confirmCta: "Επιβεβαίωση email",
  confirming: "Επιβεβαίωση…",
  confirmedEyebrow: "Το email επιβεβαιώθηκε",
  confirmedTitle: "Όλα έτοιμα.",
  confirmedLead: "Η διεύθυνση επιβεβαιώθηκε. Μπορείτε να συνδεθείτε.",
  confirmedNote:
    "Αν ζητήσατε ένταξη σε κοινότητα, ένας διαχειριστής πρέπει ακόμα να σας εγκρίνει πριν ψηφίσετε.",
  confirmFailEyebrow: "Αποτυχία επιβεβαίωσης",
  confirmFailTitle: "Ο σύνδεσμος δεν δούλεψε.",
  confirmFailNote:
    "Ήδη επιβεβαιωμένο; Απλώς συνδεθείτε. Αλλιώς συνδεθείτε και θα σας προσφέρουμε νέο email.",
  confirmFailLogin: "Στη σύνδεση",
  confirmIncomplete:
    "Ο σύνδεσμος επιβεβαίωσης είναι ελλιπής. Χρησιμοποιήστε το κουμπί από το email.",
  unconfirmedTitle: "Επιβεβαιώστε πρώτα το email.",
  unconfirmedBody:
    "Στείλαμε σύνδεσμο επιβεβαίωσης στο {email}. Δείτε τα εισερχόμενα (και τα ανεπιθύμητα) και συνδεθείτε ξανά.",
  unconfirmedSent:
    "Αν ο λογαριασμός χρειάζεται ακόμα επιβεβαίωση, ένα νέο email είναι καθ' οδόν.",
  unconfirmedSend: "Αποστολή νέου email επιβεβαίωσης",
  unconfirmedSending: "Αποστολή…",
  forgotLink: "Ξεχάσατε τον κωδικό;",
  forgotEyebrow: "Επαναφορά κωδικού",
  forgotTitle: "Ξεχάσατε τον κωδικό σας;",
  forgotLead: "Γράψτε το email της εγγραφής σας και θα σας στείλουμε σύνδεσμο για νέο κωδικό.",
  forgotSubmit: "Αποστολή συνδέσμου",
  forgotSending: "Αποστολή…",
  forgotSent: "Αν υπάρχει λογαριασμός για το {email}, ένας σύνδεσμος επαναφοράς είναι καθ' οδόν. Δείτε τα εισερχόμενα (και τα ανεπιθύμητα).",
  forgotBack: "Πίσω στη σύνδεση",
  resetEyebrow: "Επαναφορά κωδικού",
  resetTitle: "Επιλέξτε νέο κωδικό.",
  resetLead: "Τουλάχιστον 8 χαρακτήρες. Θα αποσυνδεθείτε από όλες τις άλλες συσκευές.",
  resetNewPassword: "Νέος κωδικός",
  resetRepeatPassword: "Επανάληψη νέου κωδικού",
  resetMismatch: "Οι κωδικοί δεν ταιριάζουν",
  resetSubmit: "Αποθήκευση νέου κωδικού",
  resetSaving: "Αποθήκευση…",
  resetDoneEyebrow: "Ο κωδικός άλλαξε",
  resetDoneTitle: "Ο νέος κωδικός ορίστηκε.",
  resetDoneLead: "Μπορείτε να συνδεθείτε με αυτόν τώρα.",
  resetInvalid: "Ο σύνδεσμος επαναφοράς είναι άκυρος, ήδη χρησιμοποιημένος ή έχει λήξει. Ζητήστε νέο.",
  resetIncomplete: "Ο σύνδεσμος επαναφοράς είναι ελλιπής. Χρησιμοποιήστε το κουμπί από το email.",
  resetFail: "Ο κωδικός δεν άλλαξε. Ζητήστε νέο σύνδεσμο και δοκιμάστε ξανά.",
  resetRequestNew: "Στείλτε μου νέο σύνδεσμο",
  passwordTooLong: "Ο κωδικός είναι πολύ μεγάλος (έως 72 χαρακτήρες)",
  inviteEyebrow: "Πρόσκληση",
  inviteJoin: "Ένταξη: {title}",
  inviteLead:
    "Ένας διαχειριστής πρέπει ακόμα να σας εγκρίνει πριν ψηφίσετε εδώ.",
  inviteAlready: "Είστε ήδη μέλος αυτής της κοινότητας.",
  inviteOpen: "Άνοιγμα κοινότητας",
  inviteWaiting: "Το αίτημά σας περιμένει έγκριση διαχειριστή.",
  inviteBack: "Πίσω στις κοινότητές μου",
  inviteCreate: "Δημιουργία λογαριασμού",
  inviteHaveAccount: "Έχω ήδη λογαριασμό",
  inviteThisCommunity: "αυτή την κοινότητα",
  inviteRequest: "Αίτημα ένταξης στο {title}",
  welcomeHi: "Καλώς ήρθατε στο {plan}.",
  welcomeBody:
    "Ευχαριστούμε! Το πλάνο είναι ενεργό. Τα νέα όρια ισχύουν σε όλες τις κοινότητες.",
  welcomeThanks: "Ευχαριστούμε!",
  welcomeSlow:
    "Η πληρωμή αργεί λίγο να επιβεβαιωθεί. Το πλάνο θα ενημερωθεί μόνο του· δείτε τη χρέωση σε ένα λεπτό.",
  welcomeActivating: "Ενεργοποίηση πλάνου…",
  welcomeMoment: "Χρειάζεται μόνο μια στιγμή.",
  welcomeCommunities: "Στις κοινότητές μου",
  welcomeBilling: "Προβολή χρέωσης",
  adminLoginTitle: "Σύνδεση διαχειριστή",
  adminLoginLead: "Ξεχωριστός προστατευμένος χώρος διαχειριστή.",
  adminLoginNote: "Αυτός ο σύνδεσμος δεν εμφανίζεται στη δημόσια πλοήγηση.",
  officialBallot: "Επίσημο ψηφοδέλτιο",
  votingOpen: "Ανοιχτή ψηφοφορία",
  opensSoon: "Ανοίγει σύντομα",
  votingClosed: "Έκλεισε",
  opens: "Ανοίγει",
  closes: "Κλείνει",
  closed: "Έκλεισε",
  questionN: "Ερώτηση {n}",
  markOne: "Επιλέξτε μία απάντηση",
  choice: "επιλογή",
  choices: "επιλογές",
  ballotOptions: "Επιλογές ψηφοδελτίου",
  voteRecorded: "Η ψήφος καταχωρήθηκε",
  ballotCounted: "Το ψηφοδέλτιο μετρήθηκε. Δεν αλλάζει.",
  notOpenYet: "Η ψηφοφορία δεν έχει ανοίξει ακόμα.",
  electionClosed: "Η ψηφοφορία έχει κλείσει.",
  voteFrom: "Μπορείτε να ψηφίσετε από",
  endedSo: "Έληξε {date}, οπότε δεν γίνονται άλλες ψήφοι.",
  casting: "Καταχώρηση…",
  castFor: "Ψήφος για «{name}»",
  castBallot: "Καταχώρηση ψήφου",
  answerEvery: "Απαντήστε σε κάθε ερώτηση για να ψηφίσετε",
  oneBallot:
    "Ένα ψηφοδέλτιο ανά μέλος — οριστικό μόλις καταχωρηθεί. Καταγράφεται ότι ψηφίσατε, πότε και από ποια συσκευή.",
  whyChoose: "Γιατί αυτή",
  hiBallot: "Γεια σου {name}, αυτό το ψηφοδέλτιο είναι για εσένα.",
  voteFail: "Η ψήφος δεν καταχωρήθηκε.",
  thanksVoted: "Ευχαριστούμε, η ψήφος σας μπήκε.",
  ballotRecorded:
    "Το ψηφοδέλτιο για «{title}» καταχωρήθηκε. Αυτός ο σύνδεσμος δεν χρησιμοποιείται ξανά.",
  alreadyVoted: "Έχετε ήδη ψηφίσει.",
  alreadyVotedBody:
    "Το ψηφοδέλτιό σας{forTitle} καταχωρήθηκε. Δεν αλλάζει, και ο σύνδεσμος δεν χρησιμοποιείται ξανά.",
  inviteExpired: "Η πρόσκληση έληξε.",
  inviteExpiredBody:
    "Η ψηφοφορία{onTitle} έκλεισε, οπότε ο σύνδεσμος δεν ισχύει.",
  notStarted: "Η ψηφοφορία δεν έχει ανοίξει ακόμα.",
  notStartedBody:
    "Επιστρέψτε σε αυτόν τον σύνδεσμο όταν ξεκινήσει η ψηφοφορία.",
  invalidLink: "Ο σύνδεσμος δεν ισχύει.",
  invalidLinkBody:
    "Ίσως αντιγράφηκε ελλιπώς. Ανοίξτε τον σύνδεσμο από το τελευταίο email πρόσκλησης.",
  cantLoad: "Δεν μπορούμε να φορτώσουμε αυτό το ψηφοδέλτιο τώρα.",
  tryMinute: "Δοκιμάστε τον σύνδεσμο ξανά σε ένα λεπτό.",
  resultsInvalid: "Ο σύνδεσμος αποτελεσμάτων δεν ισχύει.",
  resultsInvalidBody:
    "Η ψηφοφορία μπορεί να είναι ακόμα ανοιχτή, ή ο σύνδεσμος αντιγράφηκε ελλιπώς.",
  completed: "Ολοκληρώθηκε",
  timelineEyebrow: "Ιστορικό κοινότητας",
  timelineLead:
    "Ό,τι έχει ψηφίσει αυτή η κοινότητα: τι είναι ανοιχτό τώρα, και το ιστορικό των αποφάσεων.",
  openNow: "Ανοιχτές",
  upcoming: "Προσεχείς",
  completedStat: "Ολοκληρωμένες",
  ballotsCast: "Ψηφοδέλτια",
  votingOpenNow: "Ψηφοφορία ανοιχτή τώρα",
  votedOf: "{voted} από {eligible} ψήφισαν",
  ballot: "ψηφοδέλτιο",
  ballots: "ψηφοδέλτια",
  openUntil: "Ανοιχτή μέχρι",
  openBallot: "Άνοιγμα ψηφοδελτίου →",
  youVoted: "Ψηφίσατε",
  youVotedFor: "Ψηφίσατε: {name}",
  shareResults: "Κοινοποίηση αποτελεσμάτων",
  adminResults: "Αποτελέσματα διαχειριστή",
  ballotLabel: "Ψηφοδέλτιο",
  tie: "Ισοπαλία",
  winner: "Νικητής",
  outcome: "Αποτέλεσμα",
  questionsN: "{n} ερωτήσεις",
  noVotesCast: "Δεν υπήρξαν ψήφοι",
  fullResults: "Πλήρη αποτελέσματα",
  scheduled: "Προγραμματισμένη",
  edit: "Επεξεργασία",
  opensCloses: "Ανοίγει {start} · κλείνει {end}. Κανείς δεν ψηφίζει πριν.",
  noActive: "Δεν υπάρχει ανοιχτή ψηφοφορία τώρα",
  noActiveBody:
    "Όταν ανοίξει μια ψηφοφορία, το ψηφοδέλτιο εμφανίζεται εδώ στην κορυφή.",
  noPast: "Δεν υπάρχουν παλιές ψηφοφορίες",
  noPastBody: "Οι ολοκληρωμένες ψηφοφορίες και τα αποτελέσματα μαζεύονται εδώ.",
  earlier: "Νωρίτερα",
  overview: "Επισκόπηση",
  overviewLead: "Τι συμβαίνει στην κοινότητα αυτή τη στιγμή.",
  activeVotes: "Ενεργές ψηφοφορίες",
  pastVotes: "Παλιές ψηφοφορίες",
  pendingMembers: "Εκκρεμή μέλη",
  recentElections: "Πρόσφατες ψηφοφορίες",
  allElections: "Όλες οι ψηφοφορίες",
  waitingApproval: "Αναμονή έγκρισης",
  allMembers: "Όλα τα μέλη",
  moreN: "+{n} ακόμα",
  nobodyWaiting: "Κανείς δεν περιμένει. Νέα αιτήματα θα φανούν εδώ.",
  workspace: "Χώρος εργασίας",
  electionsTitle: "Ψηφοφορίες",
  electionsLead:
    "Δημιουργήστε ψηφοφορίες, παρακολουθήστε τις ανοιχτές και ανοίξτε τα αποτελέσματα.",
  membersTitle: "Μέλη",
  membersLead: "{n} μέλη",
  membersLeadOne: "{n} μέλος",
  membersLeadPending: "{n} μέλη · {pending} περιμένουν έγκριση",
  electionsTotal: "{n} συνολικά",
  noElections: "Καμία ψηφοφορία ακόμα",
  noElectionsBody: "Δημιουργήστε την πρώτη ψηφοφορία για να ξεκινήσετε.",
  electionN: "Ψηφοφορία {n}",
  option: "επιλογή",
  options: "επιλογές",
  vote: "ψήφος",
  votes: "ψήφοι",
  noMembers: "Δεν υπάρχουν μέλη σε αυτή την κοινότητα ακόμα.",
  approve: "Έγκριση",
  reject: "Απόρριψη",
  seePlans: "Δείτε τα πλάνα",
  statusDraft: "Πρόχειρο",
  statusLive: "Ζωντανή",
  statusClosed: "Κλειστή",
  statusApproved: "Εγκεκριμένο",
  statusPending: "Εκκρεμεί",
  statusRejected: "Απορρίφθηκε",
  shellOverview: "Επισκόπηση",
  shellElections: "Ψηφοφορίες",
  shellMembers: "Μέλη",
  shellVoteLog: "Αρχείο ψήφων",
  shellTimeline: "Ιστορικό κοινότητας",
  shellAllCommunities: "Όλες οι κοινότητες",
  shellWorkspace: "Χώρος εργασίας",
  shellCommunity: "Κοινότητα",
  shellAccount: "Λογαριασμός",
  shellAdmin: "Χώρος διαχειριστή",
  openMenu: "Άνοιγμα μενού",
  closeMenu: "Κλείσιμο μενού",
  createElection: "Νέα ψηφοφορία",
  createElectionLead:
    "Κάντε μια ερώτηση, προσθέστε τις επιλογές και διαλέξτε πόσο θα διαρκέσει.",
  pricingEyebrow: "Τιμές",
  pricingTitle: "Ένα πλάνο για",
  pricingAccent: "κάθε ψήφο",
  pricingLead:
    "Ξεκινήστε δωρεάν. Αναβαθμίστε όταν μεγαλώσει η ομάδα. Ακύρωση όποτε θέλετε.",
  pricingLegal:
    "Οι πληρωμές γίνονται μέσω Paddle, του εμπόρου καταγραφής μας. Οι τιμές μπορεί να περιλαμβάνουν φόρους. Ακύρωση όποτε θέλετε. Δείτε τους",
  monthly: "Μηνιαία",
  yearly: "Ετήσια",
  billingPeriod: "Περίοδος χρέωσης",
  startFree: "Δωρεάν έναρξη",
  openCommunities: "Άνοιγμα κοινοτήτων",
  createToSubscribe: "Λογαριασμός για συνδρομή",
  changeInBilling: "Αλλαγή πλάνου στη χρέωση",
  subscribe: "Συνδρομή",
  openingCheckout: "Άνοιγμα πληρωμής…",
  yourPlan: "Το πλάνο σας",
  popular: "Δημοφιλές",
  priceFree: "Δωρεάν",
  priceUnavailable: "Η τιμή δεν είναι διαθέσιμη",
  loadingPrice: "Φόρτωση τιμής",
  paymentsOff: "Οι διαδικτυακές πληρωμές δεν είναι ακόμα διαθέσιμες.",
  pricesFail: "Δεν φορτώθηκαν οι τιμές. Ανανεώστε τη σελίδα.",
  pricesTax: "Οι τιμές είναι για την τοποθεσία σας και περιλαμβάνουν φόρους.",
  checkoutProblem: "Πρόβλημα στην πληρωμή. Δοκιμάστε ξανά.",
  checkoutFail: "Δεν ανοίξαμε την πληρωμή. Δοκιμάστε ξανά.",
  planFull: "Το πλάνο είναι γεμάτο",
  onPlan: "Είστε στο πλάνο {plan}.",
  planFullBody:
    "Το πλάνο {plan} περιλαμβάνει {slots}. Κλείστε την τρέχουσα ψηφοφορία, ή αναβαθμίστε για άλλη μία.",
  planFullDraft:
    "Το πρόχειρο μένει σε αυτή την καρτέλα. Ανοίξτε τα πλάνα σε νέα καρτέλα, αγοράστε, μετά επιστρέψτε και πατήστε Αποθήκευση.",
  keepEditing: "Συνέχεια επεξεργασίας",
  limitVotersTitle: "Η ψηφοφορία ξεπερνά το πλάνο σας",
  limitVotersBody: "Η ψηφοφορία έχει {voters} ψηφοφόρους. Το πλάνο {plan} καλύπτει ψηφοφορίες έως {cap}.",
  limitTooBig: "Οι ψηφοφορίες με πάνω από 250 ψηφοφόρους χρειάζονται προσαρμοσμένο πλάνο. Γράψτε μας και θα το ρυθμίσουμε.",
  payOnceTitle: "Πληρώστε μία φορά για αυτή την ψηφοφορία",
  payOnceBody: "Έως {n} ψηφοφόροι. Χωρίς συνδρομή: πληρώνετε μία φορά και η ψηφοφορία καλύπτεται.",
  payOnceButton: "Πληρωμή {price}",
  payOnceButtonNoPrice: "Πληρωμή για αυτή την ψηφοφορία",
  payOnceWaiting: "Επιβεβαίωση πληρωμής…",
  payOnceSlow: "Η πληρωμή ελήφθη. Μπορεί να χρειαστεί ένα λεπτό: πατήστε ξανά Αποθήκευση σε λίγο.",
  runningVoteFull: "Η ψηφοφορία «{title}» είναι για έως {voters} ψηφοφόρους και είναι γεμάτη. Εγκρίνετε το μέλος όταν τελειώσει, ή αναβαθμίστε το πλάνο.",
  pricingPerVoteTitle: "Ψηφίζετε σπάνια; Πληρώστε ανά ψηφοφορία",
  pricingPerVoteBody: "Χωρίς συνδρομή. Όταν μια ψηφοφορία ξεπερνά το πλάνο σας, πληρώνετε μία φορά για αυτήν κατά τη δημιουργία της.",
  pricingPerVoteLine: "Μία ψηφοφορία, έως {n} ψηφοφόροι",
  howVoteRuns: "Πώς τρέχει μια ψηφοφορία",
  peopleAsk: "Ερωτήσεις που κάνουν",
  startNext: "Ξεκινήστε την επόμενη ψηφοφορία δωρεάν",
  startNextBody:
    "Χωρίς κάρτα στο Free. Αναβάθμιση μόνο όταν μεγαλώσει η ομάδα.",
  alsoFor: "Επίσης για",
  home: "Αρχική",
  seePricing: "Δείτε τιμές",
  freeDesc: "Για μικρή ομάδα που ξεκινά.",
  proDesc: "Για συλλόγους και κοινότητες που ψηφίζουν συχνά.",
  businessDesc: "Για μεγαλύτερους οργανισμούς.",
  freeFeat: [
    "Απεριόριστα μέλη",
    "Ψηφοφορίες έως 15 ψηφοφόρων",
    "1 ενεργή ψηφοφορία κάθε φορά",
    "Προσκλήσεις με email",
    "Βασικά αποτελέσματα",
    "Μυστικά ψηφοδέλτια",
    "Πρακτικό ψηφοφορίας για εκτύπωση ή PDF",
  ],
  proFeat: [
    "Όλα όσα έχει το Free",
    "Ψηφοφορίες έως 50 ψηφοφόρων",
    "Απεριόριστες ψηφοφορίες",
  ],
  businessFeat: [
    "Όλα όσα έχει το Pro",
    "Ψηφοφορίες έως 250 ψηφοφόρων",
    "Απεριόριστες ψηφοφορίες",
    "Προτεραιότητα στην υποστήριξη",
  ],
  slotOne: "1 ενεργή ψηφοφορία κάθε φορά",
  slotMany: "{n} ενεργές ψηφοφορίες κάθε φορά",
  resultsAnonymous:
    "Τα ψηφοδέλτια είναι μυστικά. Η σελίδα δείχνει τον αριθμό, ποτέ πώς ψήφισε κάποιος.",
  backCommunity: "Πίσω στην κοινότητα",
  voteLogTitle: "Αρχείο ψήφων",
  voteLogLead:
    "Ποιος ψήφισε και πότε. Τα ψηφοδέλτια είναι μυστικά: η επιλογή πίσω από κάθε ψήφο δεν φαίνεται σε κανέναν.",
  recentVotes: "Πρόσφατες ψήφοι",
  noVotesYet: "Καμία ψήφος ακόμα",
  noVotesBody: "Οι ψήφοι θα εμφανιστούν εδώ όταν τα μέλη αρχίσουν να ψηφίζουν.",
  votedBadge: "Ψήφισε",
  voter: "Ψηφοφόρος",
  electionCol: "Ψηφοφορία",
  timeCol: "Ώρα",
  copyLink: "Αντιγραφή συνδέσμου",
  linkCopied: "Ο σύνδεσμος αντιγράφηκε",
  createElectionBtn: "Νέα ψηφοφορία",
  perYear: "/έτος",
  backDashboard: "Πίσω στην επισκόπηση",
  editElection: "Επεξεργασία ψηφοφορίας",
  resultsHidden:
    "Τα αποτελέσματα μένουν κρυφά όσο η ψηφοφορία είναι ανοιχτή. Κλείστε την για να δημοσιευτούν.",
  draftNotice:
    "Η ψηφοφορία είναι ακόμα πρόχειρο. Δημοσιεύστε την όταν είναι έτοιμη.",
  electionDetails: "Στοιχεία ψηφοφορίας",
  community: "Κοινότητα",
  votingType: "Τύπος ψηφοφορίας",
  oneChoicePer: "Μία επιλογή ανά ερώτηση",
  singleChoice: "Μία επιλογή",
  votesAnonymous:
    "Μυστική ψηφοφορία — καταγράφεται ότι ένα μέλος ψήφισε, ποτέ ποια επιλογή διάλεξε. Τα ψηφοδέλτια αποθηκεύονται χωρίς το όνομα του ψηφοφόρου.",
  results: "Αποτελέσματα",
  finalResults: "Τελικά αποτελέσματα αυτής της ψηφοφορίας",
  copyResultsLink: "Αντιγραφή συνδέσμου αποτελεσμάτων",
  totalVotes: "Σύνολο ψήφων",
  winnerShare: "Μερίδιο νικητή",
  questionsWord: "Ερωτήσεις",
  optionsWord: "Επιλογές",
  votedOfShort: "{voted} από {eligible} ψήφισαν",
  memberVoted: "μέλος έχει ψηφίσει",
  membersVoted: "μέλη έχουν ψηφίσει",
  votedCol: "Ψήφισαν",
  eligibleCol: "Δικαιούχοι",
  loading: "Φόρτωση…",
  turnoutLabel: "Συμμετοχή",
  leftCol: "Έμειναν",
  ofN: "από {n}",
  closeVoting: "Κλείσιμο ψηφοφορίας",
  noResults: "Δεν υπάρχουν αποτελέσματα ακόμα",
  resultsAppear: "Τα αποτελέσματα εμφανίζονται μετά τις ψήφους.",
  optionN: "Επιλογή {n}",
  optionName: "Όνομα επιλογής {n}",
  removeOptionN: "Αφαίρεση επιλογής {n}",
  empty: "Κενή",
  name: "Όνομα",
  namePh: "Ναι, Όχι, ένα άτομο, μια εταιρεία…",
  descOptional: "Περιγραφή (προαιρετικά)",
  descOptionPh: "Σύντομο βιογραφικό ή περιγραφή επιλογής",
  whyVoteOptional: "Γιατί αυτή η επιλογή (προαιρετικά)",
  whyVotePh: "Γιατί να επιλέξουν αυτή την απάντηση;",
  electionTitle: "Τίτλος ψηφοφορίας",
  electionTitlePh: "Πρόεδρος κοινότητας 2026",
  electionDescPh: "Περιγράψτε την ψηφοφορία σε λίγες προτάσεις",
  addCandidate: "Προσθήκη απάντησης",
  hideExtra: "Δεν θέλω τα επιπλέον πεδία — απλώς κρύψτε τα.",
  hideExtraHint:
    "Η περιγραφή και η αιτιολόγηση μένουν προαιρετικές. Αρκεί το όνομα.",
  answerOptions: "Απαντήσεις για να διαλέξουν",
  answerOptionsHint: "Κάθε μέλος διαλέγει μία. Προσθέστε τουλάχιστον δύο.",
  questionLabel: "Τι ρωτάτε;",
  questionHint: "Γράψτε το ως ερώτηση, όπως θα το διαβάσουν τα μέλη.",
  questionExample: "Να εγκαταστήσουμε νέες κάμερες στην είσοδο;",
  optionDetails: "Προσθέστε σύντομη περιγραφή σε κάθε απάντηση",
  optionDetailsHint:
    "Προαιρετικό: μια γραμμή λεπτομέρειας και ένας λόγος, δίπλα στην απάντηση.",
  moreSettings: "Περισσότερες ρυθμίσεις",
  fewerSettings: "Λιγότερες ρυθμίσεις",
  yesNoQuick: "Απλά Ναι / Όχι",
  writeModeTab: "Γράψτε το",
  fieldsModeTab: "Ανά πεδίο",
  aiLead: "Μιλήστε με το CommunityVoteAI. Γράφει το ψηφοδέλτιο, εσείς το ελέγχετε και δημιουργείτε την ψηφοφορία.",
  aiHello: "Γεια σας, είμαι το CommunityVoteAI και θα σας βοηθήσω να στήσετε μια ψηφοφορία. Τι πρέπει να αποφασίσουν τα μέλη σας; Γράψτε το με δικά σας λόγια ή διαλέξτε κάτι για αρχή.",
  aiStartYesNo: "Ερώτηση με ναι ή όχι",
  aiStartOptions: "Επιλογή ανάμεσα σε πολλά",
  aiStartPerson: "Εκλογή προσώπου",
  aiStartDate: "Επιλογή ημερομηνίας",
  aiPlaceholder: "Γράψτε στο CommunityVoteAI…",
  aiSend: "Αποστολή",
  aiWriting: "Γράφει…",
  aiPrivacy: "Το CommunityVoteAI μπορεί να κάνει λάθη, γι' αυτό ελέγξτε το ψηφοδέλτιο. Μη γράφετε προσωπικά στοιχεία άλλων.",
  aiOpenFor: "Η ψηφοφορία μένει ανοιχτή για {length}.",
  aiOnCreate: "Ανοίγει μόλις τη δημιουργήσετε, και κάθε εγκεκριμένο μέλος παίρνει προσωπικό σύνδεσμο με email.",
  aiCreate: "Δημιουργία ψηφοφορίας",
  aiEdit: "Επεξεργασία με το χέρι",
  aiByHand: "Με τη φόρμα",
  aiBack: "Πίσω στο CommunityVoteAI",
  aiLimit: "Χρησιμοποιήσατε όλα τα σημερινά μηνύματα προς το CommunityVoteAI. Δοκιμάστε ξανά αύριο ή συνεχίστε με τη φόρμα.",
  aiTooLong: "Το κείμενο είναι πολύ μεγάλο. Κρατήστε το κάτω από 4.000 χαρακτήρες.",
  aiFailed: "Το CommunityVoteAI δεν απαντά αυτή τη στιγμή. Στείλτε το ξανά σε λίγο ή συνεχίστε με τη φόρμα.",
  helpOpen: "Βοήθεια",
  helpTitle: "Κάτι δεν λειτουργεί;",
  helpHello: "Γράψτε μας τι συνέβη και αφήστε το email σας. Θα σας απαντήσουμε εκεί.",
  helpMessage: "Ποιο είναι το πρόβλημα;",
  helpEmpty: "Γράψτε τι συνέβη.",
  helpSend: "Αποστολή",
  helpSending: "Αποστολή…",
  helpSent: "Ευχαριστούμε, σημειώσαμε το πρόβλημα. Θα σας απαντήσουμε στο {email}.",
  helpFailed: "Το μήνυμα δεν στάλθηκε. Δοκιμάστε ξανά σε λίγο ή γράψτε στο {email}.",
  ballotTextLabel: "Για τι ψηφίζουν τα μέλη;",
  ballotTextHint: "Γράψτε την ερώτηση στην πρώτη γραμμή και κάθε απάντηση σε δική της γραμμή από κάτω. Αφήστε μια κενή γραμμή πριν από την επόμενη ερώτηση. Ερώτηση χωρίς απαντήσεις παίρνει Ναι / Όχι.",
  ballotTextPlaceholder: "Να εγκαταστήσουμε κάμερες στην είσοδο;\n\nΠοια εταιρεία να καθαρίζει την πολυκατοικία;\nΚαθαρό Σπίτι\nΛάμψη Plus\nΚύριος Νίκος",
  exampleYesNo: "Παράδειγμα: Ναι / Όχι",
  exampleYesNoText: "Να βάψουμε τη σκάλα αυτή την άνοιξη;",
  exampleMany: "Παράδειγμα: πολλές ερωτήσεις",
  exampleManyText: "Να εγκαταστήσουμε κάμερες στην είσοδο;\n\nΠοια εταιρεία να καθαρίζει την πολυκατοικία;\nΚαθαρό Σπίτι\nΛάμψη Plus\nΚύριος Νίκος\n\nΠοια μέρα σας βολεύει για την επόμενη συνάντηση;\nΔευτέρα\nΤετάρτη\nΣάββατο",
  previewHeading: "Έτσι θα το δουν τα μέλη",
  previewEmpty: "Αρχίστε να γράφετε και το ψηφοδέλτιο εμφανίζεται εδώ.",
  autoYesNoNote: "Δεν γράψατε απαντήσεις, οπότε τα μέλη επιλέγουν Ναι ή Όχι.",
  warnOneAnswer: "Η ερώτηση {n} έχει μόνο μία απάντηση. Προσθέστε άλλη μία ή σβήστε την για Ναι / Όχι.",
  warnDuplicate: "Ερώτηση {n}: το «{answer}» γράφτηκε δύο φορές. Εμφανίζεται μία.",
  moreSettingsHintText: "Προγραμματίστε το για αργότερα ή προσθέστε περιγραφή.",
  exampleReplaceConfirm: "Να αντικατασταθεί ό,τι γράψατε με το παράδειγμα;",
  yesWord: "Ναι",
  noWord: "Όχι",
  votingLength: "Για πόσο να μένει ανοιχτή η ψηφοφορία;",
  removeQuestion: "Αφαίρεση ερώτησης",
  questionDeciding: "Τι αποφασίζουν;",
  addOption: "Προσθήκη επιλογής",
  addQuestion: "Άλλη ερώτηση",
  saving: "Αποθήκευση...",
  saveElection: "Αποθήκευση ψηφοφορίας",
  updateElection: "Ενημέρωση ψηφοφορίας",
  candidates: "Επιλογές",
  candidateN: "Επιλογή {n}",
  removeCandidateN: "Αφαίρεση επιλογής {n}",
  inviteMembers: "Πρόσκληση μελών",
  shareLink: "Κοινοποίηση συνδέσμου",
  inviteLink: "Σύνδεσμος πρόσκλησης",
  copied: "Αντιγράφηκε",
  copy: "Αντιγραφή",
  inviteLinkHelp:
    "Οι νέοι δημιουργούν λογαριασμό. Όσοι έχουν ήδη, συνδέονται και ζητούν ένταξη. Εγκρίνετε τα αιτήματα στα Μέλη.",
  emailAddresses: "Διευθύνσεις email",
  sendInvitation: "Αποστολή πρόσκλησης",
  invitationSent: "Η πρόσκληση στάλθηκε",
  invitationsSent: "{n} προσκλήσεις στάλθηκαν",
  invitePendingHelp:
    "Εμφανίζονται ως εκκρεμή στα Μέλη μέχρι να τους εγκρίνετε.",
  notSent: "Δεν στάλθηκαν",
  inviteEmailHelp:
    "Τους στέλνουμε σύνδεσμο για αυτή την κοινότητα. Χωρίστε τις διευθύνσεις με κόμμα. Οι νέοι εγγράφονται, οι υπάρχοντες συνδέονται, και εσείς εγκρίνετε κάθε αίτημα στα Μέλη.",
  closeVotingQ: "Κλείσιμο ψηφοφορίας;",
  closeVotingBody:
    "Θέλετε να κλείσετε την ψηφοφορία για {title}; Τα αποτελέσματα θα δημοσιευτούν και τα μέλη δεν θα μπορούν να ψηφίσουν.",
  yesClose: "Ναι, κλείσιμο",
  closing: "Κλείσιμο...",
  whenStart: "Πότε ανοίγει η ψηφοφορία;",
  openNowHint: "Η ψηφοφορία ξεκινά αμέσως",
  schedule: "Προγραμματισμός",
  scheduleHint: "Επιλέξτε ημερομηνία έναρξης",
  starts: "Έναρξη",
  rightNow: "Τώρα",
  whenYouSave: "μόλις αποθηκεύσετε",
  ends: "Λήξη",
  openFor: "Η ψηφοφορία μένει ανοιχτή {length}",
  endAfterStart: "Η λήξη πρέπει να είναι μετά την έναρξη.",
  hours6: "6 ώρες",
  day1: "1 ημέρα",
  days3: "3 ημέρες",
  week1: "1 εβδομάδα",
  weeks2: "2 εβδομάδες",
  dayWord: "ημέρα",
  daysWord: "ημέρες",
  pastClosed:
    "Και οι δύο ημερομηνίες είναι στο παρελθόν, οπότε η ψηφοφορία θα αποθηκευτεί ως ήδη κλειστή.",
  startPast:
    "Η έναρξη είναι στο παρελθόν, οπότε η ψηφοφορία ανοίγει μόλις αποθηκεύσετε.",
  opensOnSave:
    "Η ψηφοφορία ανοίγει μόλις αποθηκεύσετε, και κάθε εγκεκριμένο μέλος παίρνει προσωπικό σύνδεσμο με email.",
  nobodyBefore:
    "Κανείς δεν ψηφίζει πριν τις {when}. Τα μέλη παίρνουν τον προσωπικό σύνδεσμο τότε.",
  afterLinks: "Μετά τις {when} οι σύνδεσμοι σταματούν να ισχύουν.",
  prevMonth: "Προηγούμενος μήνας",
  nextMonth: "Επόμενος μήνας",
  hour: "Ώρα",
  minute: "Λεπτό",
  done: "Έτοιμο",
  weekdays: ["Δε", "Τρ", "Τε", "Πε", "Πα", "Σα", "Κυ"],
  finalBallot: "Τελικό ψηφοδέλτιο",
  noProfile: "Δεν προστέθηκε προφίλ ακόμα.",
  candidateInfo: "Στοιχεία επιλογής",
  loadingOption: "Φόρτωση επιλογής…",
  whyElected: "Γιατί αυτή η επιλογή",
  whyPrepared: "Δεν προστέθηκε αιτιολόγηση για αυτή την επιλογή.",
  candidateBio: "Περιγραφή",
  legalEyebrow: "Νομικά",
  lastUpdated: "Τελευταία ενημέρωση {date}",
  questionsWrite: "Ερωτήσεις; Γράψτε στο",
  closeModal: "Κλείσιμο",
  closeAria: "Κλείσιμο παραθύρου",
  cookiePrefs: "Προτιμήσεις cookies",
  invalidEmail: "Μη έγκυρη διεύθυνση email",
  passwordRequired: "Ο κωδικός είναι υποχρεωτικός",
  passwordMin: "Ο κωδικός πρέπει να έχει τουλάχιστον 8 χαρακτήρες",
  passwordMax: "Ο κωδικός πρέπει να έχει λιγότερους από 100 χαρακτήρες",
  invalidLogin: "Λάθος email ή κωδικός",
  nameRequired: "Το όνομα είναι υποχρεωτικό",
  candidateNameRequired: "Το όνομα επιλογής είναι υποχρεωτικό",
  electionTitleRequired: "Ο τίτλος ψηφοφορίας είναι υποχρεωτικός",
  startRequired: "Η ημερομηνία έναρξης είναι υποχρεωτική",
  endRequired: "Η ημερομηνία λήξης είναι υποχρεωτική",
  minTwoOptions: "Προσθέστε τουλάχιστον δύο επιλογές με όνομα",
  eachQuestionTwo: "Κάθε ερώτηση χρειάζεται τουλάχιστον δύο επιλογές",
  addElectionFailed: "Η δημιουργία ψηφοφορίας απέτυχε",
  electionScheduled:
    "Η ψηφοφορία προγραμματίστηκε. Τα μέλη παίρνουν σύνδεσμο όταν ανοίξει.",
  electionSavedClosed: "Η ψηφοφορία αποθηκεύτηκε ως ήδη κλειστή.",
  electionLive:
    "Η ψηφοφορία είναι ζωντανή. Τα μέλη λαμβάνουν τους συνδέσμους με email.",
  updateFailed: "Η ενημέρωση ψηφοφορίας απέτυχε",
  updatedOk: "Η ψηφοφορία ενημερώθηκε",
  pickOption: "Επιλέξτε πρώτα μια απάντηση.",
  voteFailRetry: "Η ψήφος δεν καταχωρήθηκε. Δοκιμάστε ξανά.",
  enterEmail: "Εισαγάγετε τουλάχιστον μία διεύθυνση email.",
  inviteFail: "Οι προσκλήσεις δεν στάλθηκαν. Δοκιμάστε ξανά.",
  missingElection: "Λείπει η ψηφοφορία ή η κοινότητα.",
  closeFailed: "Το κλείσιμο ψηφοφορίας απέτυχε",
  votingClosedMsg: "Η ψηφοφορία έκλεισε",
  voterIdRequired: "Απαιτείται ταυτότητα ψηφοφόρου",
  memberUpdateFail: "Η ενημέρωση μέλους απέτυχε. Δοκιμάστε ξανά.",
  confirmInvalid:
    "Ο σύνδεσμος επιβεβαίωσης είναι άκυρος, ήδη χρησιμοποιημένος ή έχει λήξει.",
  confirmFail: "Δεν επιβεβαιώθηκε το email. Δοκιμάστε ξανά.",
  fetchElectionsFail: "Η φόρτωση ψηφοφοριών απέτυχε",
  fetchResultsFail: "Η φόρτωση αποτελεσμάτων απέτυχε",
  fetchElectionFail: "Η φόρτωση ψηφοφορίας απέτυχε",
  invalidStart: "Επιλέξτε έγκυρη ημερομηνία έναρξης",
  invalidEnd: "Επιλέξτε έγκυρη ημερομηνία λήξης",
  auditTrail: "Ίχνος ελέγχου (αυτή η ψηφοφορία)",
  ipCol: "IP",
  deviceCol: "Συσκευή",
  acceptedCol: "Αποδοχή",
  reasonCol: "Αιτία",
  acceptedVote: "Αποδεκτή",
  rejectedVote: "Απορρίφθηκε",
  electionNotFound: "Η ψηφοφορία δεν βρέθηκε",
  electionNotFoundBody: "Αυτή η ψηφοφορία δεν υπάρχει ή αφαιρέθηκε.",
  planLimitFallback: "Αυτή η ενέργεια δεν είναι διαθέσιμη στο τρέχον πλάνο.",
  copyResultsPrompt: "Αντιγράψτε αυτόν τον σύνδεσμο αποτελεσμάτων",
  talkToUs: "Επικοινωνήστε μαζί μας",
  members250plus: "250+ ψηφοφόροι",
  poweredBy: "Ιδιωτική ψηφοφορία από",
  ogPricingTitle: "Απλές τιμές. Ξεκινήστε δωρεάν, αναβαθμίστε όταν μεγαλώσετε.",
  ogPricingSubtitle:
    "Πλάνα Free, Pro και Business για ιδιωτικές ψηφοφορίες κοινοτήτων.",
  ogDefaultTitle: "Κάθε ομάδα αξίζει μια ψηφοφορία χωρίς αμφισβήτηση.",
  ogDefaultSubtitle: "Ένα μέλος, μία ψήφος. Σφραγισμένα αποτελέσματα.",
  yourBallot: "Το ψηφοδέλτιό σας",
  welcomePageTitle: "Καλώς ήρθατε",
  pendingPageTitle: "Εκκρεμεί έγκριση",
  errorPrefix: "Σφάλμα:",
};
