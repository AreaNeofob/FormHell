// Named CSS conditions for Form Hell.
//
// Each condition is a compound-selector fragment (a chain of :has() / :not() / :is()) that is
// appended to an element, e.g. `form{{STD_12}} .room--emergency` or `body{{STD_ANY_ENDING}}`.
// src/index.html refers to them as {{NAME}}; scripts/build.js expands them into index.html.
// A condition may use other conditions. Never put one inside :has(): :has() cannot be nested.
//
// Naming: STD_ = Standard track, MGT_ = Management track, LEG_ = Legal track, INT_ = Intern track, HR_ = HR track. The digits list the rooms that are
// solved, so STD_123 means "Rooms 1, 2 and 3 are solved".

module.exports = {
  // ---- Standard track: single rooms ----
  STD_1: ':has(#identity:valid)',
  STD_CONSENT_OK: ':has(#terms:checked):has(#nonbinding:checked):not(:has(#read:checked, #understand:checked, #agree:checked, #waive:checked))',
  STD_CONSENT_ALL: ':has(#read:checked):has(#understand:checked):has(#agree:checked):has(#terms:checked):has(#waive:checked):has(#nonbinding:checked)',
  STD_EXIT_OK: ':has(#final-name:valid):has(#final-began:valid):has(#final-authorize:valid):has(#final-notify:valid):has(#final-am:valid)',

  // ---- Standard track: cumulative progress ----
  STD_12: '{{STD_1}}:has(#temporal-before:checked):not(:has(#temporal-immediately:checked))', // the alternative overrides
  STD_123: '{{STD_12}}:has(#contact-emergency:checked):not(:has(#contact-myself:checked))',
  STD_1234: '{{STD_123}}{{STD_CONSENT_OK}}',
  STD_DONE: '{{STD_1234}}{{STD_EXIT_OK}}',

  // ---- Standard track: alternative dispositions ----
  STD_ASSUMED: '{{STD_123}}{{STD_CONSENT_ALL}}', // Room 4, all six statements
  STD_PERPETUAL: '{{STD_1}}:has(#temporal-immediately:checked)', // Room 2, "Immediately"
  STD_ESCALATION: '{{STD_12}}:has(#contact-myself:checked)', // Room 3, "Myself"
  STD_ALT: ':is({{STD_ASSUMED}}, {{STD_PERPETUAL}}, {{STD_ESCALATION}})',
  STD_ANY_ENDING: ':is({{STD_DONE}}, {{STD_ASSUMED}}, {{STD_PERPETUAL}}, {{STD_ESCALATION}})',

  // ---- Management track: cumulative progress ----
  MGT_1: ':has(#m-headcount:valid)',
  MGT_12: '{{MGT_1}}:has(#q5:checked):not(:has(#q0:checked))',
  MGT_123: '{{MGT_12}}:has(#m-delegate-replacement:checked):not(:has(#m-delegate-self:checked))',
  MGT_1234: '{{MGT_123}}:has(#m-effective:valid)',
  MGT_DONE: '{{MGT_1234}}:has(#m-code:valid)',

  // ---- Management track: alternative dispositions ----
  MGT_SELFMANAGED: '{{MGT_12}}:has(#m-delegate-self:checked)', // M3, "Yourself"
  MGT_NEVERHAPPENED: '{{MGT_1}}:has(#q0:checked)', // M2, "Q0"
  MGT_ALT: ':is({{MGT_SELFMANAGED}}, {{MGT_NEVERHAPPENED}})',
  MGT_ANY_ENDING: ':is({{MGT_DONE}}, {{MGT_SELFMANAGED}}, {{MGT_NEVERHAPPENED}})',

  // ---- Legal track: single rooms ----
  LEG_SURVIVAL_OK: ':has(#l-c3:checked):has(#l-c7:checked):has(#l-c9:checked):not(:has(#l-c5:checked, #l-c15:checked, #l-you:checked))', // as amended by C4
  LEG_SURVIVAL_ALL: ':has(#l-c3:checked):has(#l-c7:checked):has(#l-c9:checked):has(#l-you:checked):not(:has(#l-c5:checked, #l-c15:checked))',
  LEG_EXEC_OK: ':has(#l-exec-name:valid):has(#l-exec-party:valid):has(#l-exec-law:valid)',

  // ---- Legal track: cumulative progress ----
  LEG_1: ':has(#l-applicant:checked)', // clause 4 as amended by C1
  LEG_12: '{{LEG_1}}:has(#l-signature:valid)',
  LEG_123: '{{LEG_12}}:has(#lq-schedule:checked):not(:has(#lq-none:checked))', // clause 11 as amended by C3, with clause 2.2; "No law" overrides
  LEG_1234: '{{LEG_123}}{{LEG_SURVIVAL_OK}}',
  LEG_DONE: '{{LEG_1234}}{{LEG_EXEC_OK}}',

  // ---- Legal track: alternative dispositions ----
  LEG_SELFGOVERNING: '{{LEG_12}}:has(#lq-none:checked)', // L3, "No law"
  LEG_CLAUSETEN: '{{LEG_123}}{{LEG_SURVIVAL_ALL}}', // L4, ticking "You" as well
  LEG_ALT: ':is({{LEG_SELFGOVERNING}}, {{LEG_CLAUSETEN}})',
  LEG_ANY_ENDING: ':is({{LEG_DONE}}, {{LEG_SELFGOVERNING}}, {{LEG_CLAUSETEN}})',

  // ---- Intern track (a tutorial; not required for the final disposition) ----
  INT_TAG_OK: ':has(#i-tag-title:checked):has(#i-tag-start:checked):not(:has(#i-tag-name:checked, #i-tag-salary:checked))',
  INT_EXIT_OK: ':has(#i-out-title:valid):has(#i-out-coffee:valid)',
  INT_1: ':has(#i-title:valid)',
  INT_12: '{{INT_1}}:has(#i-machine:checked)',
  INT_123: '{{INT_12}}{{INT_TAG_OK}}',
  INT_1234: '{{INT_123}}:has(#i-notyet:checked):not(:has(#i-stopped:checked))',
  INT_DONE: '{{INT_1234}}{{INT_EXIT_OK}}',
  INT_HIRED: '{{INT_123}}:has(#i-stopped:checked)', // I4, "I have stopped asking"
  INT_ALT: ':is({{INT_HIRED}})',
  INT_ANY_ENDING: ':is({{INT_DONE}}, {{INT_HIRED}})',

  // ---- HR track (optional, like Intern) ----
  HR_NOTIFY_OK: ':has(#h-notify-emergency:checked):not(:has(#h-notify-family:checked, #h-notify-authorities:checked, #h-notify-terms:checked, #h-notify-applicant:checked, #h-notify-manager:checked))', // the terms are the applicant (3.2a)
  HR_SLIP_OK: ':has(#h-slip-file:valid):has(#h-slip-service:valid):has(#h-slip-emergency:valid):has(#h-slip-code:valid):has(#h-slip-interview:valid)',
  HR_1: ':has(#h-label:valid)',
  HR_12: '{{HR_1}}:has(#h-longer:checked)',
  HR_123: '{{HR_12}}{{HR_NOTIFY_OK}}',
  HR_1234: '{{HR_123}}:has(#h-return:checked):not(:has(#h-conflict:checked))',
  HR_DONE: '{{HR_1234}}{{HR_SLIP_OK}}',
  HR_CONFLICT: '{{HR_123}}:has(#h-conflict:checked)', // H4, "Declare a conflict of interest"
  HR_ALT: ':is({{HR_CONFLICT}})',
  HR_ANY_ENDING: ':is({{HR_DONE}}, {{HR_CONFLICT}})',

  // ---- Case file and departmental objectives (a restored case reference counts like the real thing) ----
  ALL_FILED: ':has(#file-approved:checked, #ref-approved:valid):has(#file-assumed:checked, #ref-assumed:valid):has(#file-perpetual:checked, #ref-perpetual:valid):has(#file-escalation:checked, #ref-escalation:valid):has(#file-severance:checked, #ref-severance:valid):has(#file-selfmanaged:checked, #ref-selfmanaged:valid):has(#file-neverhappened:checked, #ref-neverhappened:valid):has(#file-executed:checked, #ref-executed:valid):has(#file-selfgoverning:checked, #ref-selfgoverning:valid):has(#file-clauseten:checked, #ref-clauseten:valid):has(#file-oriented:checked, #ref-oriented:valid):has(#file-hired:checked, #ref-hired:valid):has(#file-returned:checked, #ref-returned:valid):has(#file-conflict:checked, #ref-conflict:valid)',
  ALL_COMMENDED: ':has(#claim-oriented:checked, #claim-hired:checked, #ref-intern:valid):has(#claim-approved:checked, #claim-assumed:checked, #claim-perpetual:checked, #claim-escalation:checked, #ref-standard:valid):has(#claim-severance:checked, #claim-selfmanaged:checked, #claim-neverhappened:checked, #ref-management:valid):has(#claim-executed:checked, #claim-selfgoverning:checked, #claim-clauseten:checked, #ref-legal:valid):has(#claim-returned:checked, #claim-conflict:checked, #ref-hr:valid)',
  ALL_VIOLATIONS: ':has(#v-clause:checked):has(#v-redacted:checked):has(#v-footnote:checked):has(#v-interns:checked):has(#v-record:checked):has(#v-definition:checked):has(#v-dagger:checked):has(#v-handbook:checked):has(#v-salary:checked):has(#v-reason:checked):has(#v-envelope:checked)', // every violation actually confessed
  OBJ_FINAL: ':is({{STD_ANY_ENDING}}{{MGT_ANY_ENDING}}{{LEG_ANY_ENDING}}, :has(#ref-final:valid))',
  OBJ_VIOLATIONS: ':is({{ALL_VIOLATIONS}}, :has(#ref-violations:valid))',
  OBJ_ALL: '{{OBJ_FINAL}}{{ALL_FILED}}{{ALL_COMMENDED}}{{OBJ_VIOLATIONS}}',
};
