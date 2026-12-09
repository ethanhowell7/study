/* =====================================================================
   STUDY PLAN — edit this file to change your schedule.
   - Times are 24-hour "HH:MM" (17:00 = 5:00 PM). Dates are "YYYY-MM-DD".
   - k = kind of block: "do" (study, gets a checkbox), "brk" (break/meal),
     "off" (not econ), "exam".
   - act = buttons: [label, action]. Actions:
       "src:T1F26"            one exam's questions (T1F26, T2F26, T3F26, FS23, T1S26, T1F25, T2S26, T2S25, T3S26, NEW)
       "topics:gdp,real"      questions from these lesson topics
       "lesson:tax"           open one lesson
       "learn:Macro"          lesson list (Macro or Micro)
       "mock" | "missed" | "smart" | "flagged"   practice modes
       "view:formulas"        any tab: home, learn, practice, drills, lab, formulas, cards, progress
       "drill:elasMid"        one drill type   |   "lab:tax"  open the graph lab on a mode
   ===================================================================== */
window.EC_PLAN = {
  exam: {
    title: 'EC 205 Final',
    start: '2026-12-09T15:30',
    end: '2026-12-09T18:00',
    room: '3400 Nelson',
    note: 'Your calendar says 3:30 PM; the first-day slides list the Dec 9 section at 3:00 PM. Be at Nelson by 2:50 either way.'
  },
  days: [
    { date: '2026-12-08', items: [
      { t: '15:30', e: '17:00', k: 'off', h: 'Your 3:30 commitment', p: 'No econ before or during. Nothing to do until 5.' },
      { t: '17:00', e: '17:50', k: 'do', h: 'Macro: your Fall \'26 Test 1, then lessons for what you missed', p: 'Take Test 1 (25 questions, about 25 minutes). Then check the macro bars in Learn and read the lessons for your lowest topics. If your 3:30 runs late, just do the test.', act: [['Your Test 1', 'src:T1F26'], ['Macro lessons', 'learn:Macro']] },
      { t: '17:50', e: '18:00', k: 'brk', h: 'Break', p: 'Switch gears for work.' },
      { t: '18:00', e: '20:00', k: 'off', h: 'Your work (blocked off)', p: 'Your other work. No econ.' },
      { t: '20:00', e: '21:00', k: 'brk', h: 'Dinner', p: 'A real break. No studying.' },
      { t: '21:00', e: '21:50', k: 'do', h: 'Micro A: principles, trade, supply & demand, elasticity', p: 'Lessons first, then your Fall \'26 Test 2 (25 questions). Use Drills for elasticity and opportunity-cost math if those feel shaky.', act: [['Your Test 2', 'src:T2F26'], ['Micro lessons', 'learn:Micro'], ['Elasticity drills', 'drill:elasMid']] },
      { t: '21:50', e: '', k: 'off', h: 'Done for the night', p: 'Optional: 10 minutes of flashcards. Then sleep. Sleep does more for tomorrow than another hour.' }
    ] },
    { date: '2026-12-09', items: [
      { t: '09:00', e: '09:50', k: 'do', h: 'Micro B: surplus, ceilings & floors, quotas, taxes, tariffs, externalities, public goods', p: 'The graph-heavy unit, about a third of the final, done while you\'re fresh. Read each graph lesson, play with the Graph lab, then retake your Fall \'26 Test 3.', act: [['Your Test 3', 'src:T3F26'], ['Graph lab', 'lab:tax'], ['Graph topics', 'topics:surp,cf,quota,tax,trade,ext,goods']] },
      { t: '09:50', e: '10:00', k: 'brk', h: 'Break', p: '' },
      { t: '10:00', e: '10:50', k: 'do', h: 'Mock final (50 questions, timed)', p: 'Mixed macro and micro like the real final. No feedback until the end.', act: [['Start mock final', 'mock']] },
      { t: '10:50', e: '11:05', k: 'brk', h: 'Break', p: '' },
      { t: '11:05', e: '11:50', k: 'do', h: 'Fix your weak spots', p: 'Smart review (weighted toward what you miss), then reread the lessons for your two lowest topics on the Progress tab.', act: [['Smart review', 'smart'], ['Retry missed', 'missed']] },
      { t: '12:00', e: '13:00', k: 'brk', h: 'Lunch', p: '' },
      { t: '13:00', e: '13:40', k: 'do', h: 'Light review', p: 'Formula sheet, the traps box in each lesson, flashcards, and the exam topic checklist. Nothing new.', act: [['Formulas', 'view:formulas'], ['Flashcards', 'view:cards'], ['Topic checklist', 'view:learn']] },
      { t: '13:40', e: '14:45', k: 'off', h: 'Rest', p: 'Snack, walk, relax. No cramming.' },
      { t: '14:45', e: '', k: 'do', h: 'Pack and go', p: 'Pencil, eraser, calculator (check what\'s allowed), student ID. Be at 3400 Nelson by 2:50 in case the exam starts at 3:00.' },
      { t: '15:30', e: '18:00', k: 'exam', h: 'EC 205 final · 3400 Nelson', p: 'Read every "NOT" and "FALSE". Watch which letter labels which graph. Answer the extra-credit question (2 pts), never leave it blank.' }
    ] }
  ]
};
