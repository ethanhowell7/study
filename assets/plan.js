// ===== Edit this file to change the schedule. Times are local (Eastern). =====
// Each block: [start, end, title, kind, [bullet points]]. kind: work | study | break | sleep | exam
window.EXAM_START = "2026-12-03T15:30:00";

window.PLAN = [
  { day: "Tonight · Wed Dec 2" },
  ["2026-12-02T22:05", "2026-12-03T00:05", "Finish your assignments", "work", [
    "About 2 hours. Two 55-minute sprints with a 10-minute break around 11:00.",
    "Phone in another room. Get them fully done so they're not on your mind tomorrow."
  ]],
  ["2026-12-03T00:05", "2026-12-03T00:25", "Quick review before sleep (20 min, optional)", "study", [
    "Only if you finish by about 12:15. Otherwise skip it and go to bed. Sleep matters more.",
    "Read the <a href='#ref'>LC-3 Reference</a> page: offset ranges, which instructions set the condition codes, I/O registers.",
    "Do 5 <a href='#drill-enc'>Encode</a> drills. Nothing new or stressful."
  ]],
  ["2026-12-03T00:25", "2026-12-03T00:35", "Set up for tomorrow", "break", [
    "Lay out <b>pencils</b> (the exam requires pencil), an eraser, your student ID and a water bottle.",
    "Have the class practice final PDF ready for the morning. Set your alarm for 8:00."
  ]],
  ["2026-12-03T00:35", "2026-12-03T08:00", "Sleep (about 7.5 hours)", "sleep", [
    "This is part of studying. Sleep moves what you reviewed into long-term memory, and an all-nighter would cost you more points than it gains."
  ]],
  { day: "Exam day · Thu Dec 3" },
  ["2026-12-03T08:00", "2026-12-03T08:25", "Wake up, breakfast", "break", [
    "Real breakfast and water. Read through the <a href='#facts'>Quick Facts</a> once while you eat; don't quiz yourself yet."
  ]],
  ["2026-12-03T08:25", "2026-12-03T09:40", "Diagnostic: class practice final (75 min, timed)", "study", [
    "Use the paper PDF <i>ECE109_Final_ClassPractice_Questions</i>. No notes, no calculator, pencil only, same as the real exam.",
    "If you've already taken it, take <a href='#practice'>Practice Final B</a> now instead and swap the two blocks.",
    "Enter your answers on <a href='#check'>Check Class Practice</a>. It shows which chapters cost you points."
  ]],
  ["2026-12-03T09:40", "2026-12-03T09:50", "Break", "break", ["Stand up, walk, water."]],
  ["2026-12-03T09:50", "2026-12-03T10:50", "Targeted block 1: Ch 5 ISA + Ch 7 Assembly (about 26 pts)", "study", [
    "If the diagnostic showed a weaker chapter, study that one first.",
    "<a href='#ch5'>Ch 5 guide</a>, then 15 <a href='#drill-enc'>Encode</a>, 15 <a href='#drill-dec'>Decode</a> and 10 <a href='#drill-reach'>Can it reach?</a> drills.",
    "<a href='#ch7'>Ch 7 guide</a>: build the symbol table for each class-practice program by hand."
  ]],
  ["2026-12-03T10:50", "2026-12-03T11:00", "Break", "break", ["Walk around. Don't open your phone feed."]],
  ["2026-12-03T11:00", "2026-12-03T11:50", "Targeted block 2: Ch 2 Data + Ch 3 Logic (28 pts)", "study", [
    "<a href='#ch2'>Ch 2</a>: 2's complement, overflow, masks, IEEE 754. Do 10 <a href='#drill-ieee'>IEEE</a> drills and 10 <a href='#drill-ovf'>overflow</a> drills.",
    "<a href='#ch3'>Ch 3</a>: CMOS, DeMorgan, MUX/decoder, full adder, memory size, FSM state bits."
  ]],
  ["2026-12-03T11:50", "2026-12-03T12:30", "Lunch", "break", ["A real meal, away from screens. Protein and water, and go easy on the sugar."]],
  ["2026-12-03T12:30", "2026-12-03T13:05", "Targeted block 3: Ch 8, 9, 10 + Ch 4, 6", "study", [
    "<a href='#ch8'>I/O polling</a>, <a href='#ch9'>TRAP/JSR/R7</a>, <a href='#ch10'>stack & interrupts</a>, <a href='#ch4'>instruction cycle</a>, <a href='#ch6'>loop tracing</a>.",
    "Write the keyboard polling loop and the display polling loop from memory, then check them."
  ]],
  ["2026-12-03T13:05", "2026-12-03T14:20", "Practice Final B (75 min, timed, closed notes)", "study", [
    "Take <a href='#practice'>Practice Final B</a> with the built-in timer. Use scratch paper and no calculator.",
    "Part B tip: write the address next to every line of the program first."
  ]],
  ["2026-12-03T14:20", "2026-12-03T14:50", "Review every miss", "study", [
    "For each wrong answer, read the explanation, then reread that chapter's guide section.",
    "Star the <a href='#facts'>Quick Facts</a> you missed."
  ]],
  ["2026-12-03T14:50", "2026-12-03T15:00", "Last pass, then stop", "study", [
    "Go through only your starred Quick Facts. Then <b>stop studying</b>. Cramming in the last minutes just raises anxiety."
  ]],
  ["2026-12-03T15:00", "2026-12-03T15:15", "Pack up and walk over", "break", [
    "Pencils, eraser, ID, water. Use the bathroom (you can't take your phone during the exam). Arrive by 3:15."
  ]],
  ["2026-12-03T15:30", "2026-12-03T18:30", "ECE 109 FINAL", "exam", [
    "First, write the offset ranges and the stack/interrupt steps in the margin from memory.",
    "Do Part A in order, but skip anything that takes over 3 minutes and come back to it. Never leave a bubble blank."
  ]]
];
