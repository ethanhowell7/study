// Practice Final B: original questions in the same format and chapter weights as the real final.
// Every program answer here was checked with an LC-3 assembler/simulator.
window.PRACTICE_B = {
  programs: {
    P1: { title: "Program 1 (Questions 39–42)", code:
`        .ORIG x3000
        LEA   R1, WORD
        AND   R2, R2, #0
        LD    R3, NEGA
LOOP    LDR   R0, R1, #0
        BRz   DONE
        ADD   R4, R0, R3
        BRnp  NEXT
        ADD   R2, R2, #1
NEXT    ADD   R1, R1, #1
        BRnzp LOOP
DONE    ST    R2, COUNT
        HALT
NEGA    .FILL xFFBF       ; -x41 = -'A'
WORD    .STRINGZ "BANANAS"
COUNT   .BLKW 1
        .END` },
    P2: { title: "Program 2 (Questions 43–46)", code:
`        .ORIG x3000
        LD    R6, STACK
        AND   R0, R0, #0
        ADD   R0, R0, #5
        JSR   TRIPLE
        ST    R0, ANS
        HALT
TRIPLE  ADD   R6, R6, #-1   ; push R7
        STR   R7, R6, #0
        ADD   R6, R6, #-1   ; push R1
        STR   R1, R6, #0
        ADD   R1, R0, #0
        JSR   DOUBLE
        ADD   R0, R0, R1
        LDR   R1, R6, #0    ; pop R1
        ADD   R6, R6, #1
        LDR   R7, R6, #0    ; pop R7
        ADD   R6, R6, #1
        RET
DOUBLE  ADD   R0, R0, R0
        RET
STACK   .FILL x5000
ANS     .BLKW 1
        .END` },
    P3: { title: "Program 3 (Questions 47–50)", code:
`        .ORIG x3000
        LEA   R1, MSG
NEXTCH  LDR   R0, R1, #0
        BRz   DONE
POLL    LDI   R2, DSR
        BRzp  POLL
        STI   R0, DDR
        ADD   R1, R1, #2
        BRnzp NEXTCH
DONE    HALT
DSR     .FILL xFE04
DDR     .FILL xFE06
MSG     .STRINGZ "PACKS!"
        .END` }
  },
  questions: [
  // ---------- Chapter 2 ----------
  { ch: 2, q: "What is the range of a 6-bit 2's complement integer?",
    o: ["−31 to +31", "−32 to +32", "−32 to +31", "0 to 63"], a: 2,
    why: "n bits gives −2<sup>n−1</sup> to 2<sup>n−1</sup>−1, so 6 bits gives −32 to +31. (0 to 63 is the <i>unsigned</i> range.)" },
  { ch: 2, q: "What is the decimal value of <code>xE6</code> interpreted as an 8-bit 2's complement integer?",
    o: ["230", "−25", "−102", "−26"], a: 3,
    why: "The MSB is set, so the number is negative. Fast way: unsigned value − 256 = 230 − 256 = <b>−26</b>. Check: flip 1110 0110 to 0001 1001, add 1 to get 0001 1010 = 26." },
  { ch: 2, q: "Represent −45 as an 8-bit 2's complement number in hex.",
    o: ["xD3", "xAD", "xD2", "x2D"], a: 0,
    why: "45 = 0010 1101. Flip: 1101 0010. Add 1: 1101 0011 = <b>xD3</b>. (xAD is sign-magnitude; xD2 is 1's complement, where you forgot the +1.)" },
  { ch: 2, q: "In 8-bit 2's complement, compute <code>x5A + x3C</code>.",
    o: ["x96, no overflow", "x96, overflow", "x16, overflow", "x86, overflow"], a: 1,
    why: "x5A + x3C = x96. Two positives (90 + 60 = 150) produced a result with MSB 1, which is negative. That's <b>overflow</b>, since 150 > 127." },
  { ch: 2, q: "Which operation inverts bits [7:4] of R1 and leaves every other bit unchanged?",
    o: ["AND with x00F0", "OR with x00F0", "XOR with xFF0F", "XOR with x00F0"], a: 3,
    why: "XOR with 1 flips a bit; XOR with 0 keeps it. x00F0 has 1s only in bits [7:4]. AND masks clear bits, and OR masks set bits." },
  { ch: 2, q: "Which hex word is −6.25 in IEEE 754 single precision?",
    o: ["x40C80000", "xC0C80000", "xC0480000", "xC1480000"], a: 1,
    why: "6.25 = 110.01₂ = 1.1001 × 2². Sign = 1; exponent = 2 + 127 = 129 = 1000 0001; fraction = 1001 0…. Bits: 1 10000001 1001000… = 1100 0000 1100 1000 … = <b>xC0C80000</b>. (xC0480000 = −3.125, and xC1480000 = −12.5.)" },
  { ch: 2, q: "R0 holds an ASCII digit such as '7' (x37). Why can't <code>ADD R0, R0, #-48</code> convert it to its numeric value?",
    o: ["ASCII digits start at x40, not x30", "ADD cannot use negative immediates", "−48 is outside the imm5 range (−16 to +15), so it won't assemble", "It would set the wrong condition codes"], a: 2,
    why: "The idea (subtract x30 = 48) is right, but imm5 only holds −16…+15. Store −48 (xFFD0) with <code>.FILL</code>, then <code>LD</code> it and ADD the register." },
  // ---------- Chapter 3 ----------
  { ch: 3, q: "A CMOS gate has two P-type transistors in <b>parallel</b> from Vdd to the output and two N-type transistors in <b>series</b> from the output to ground. Which gate is it?",
    o: ["NOR", "AND", "NAND", "OR"], a: 2,
    why: "The output is pulled low only when <i>both</i> N-types conduct (A = B = 1). It's high otherwise. That is NAND. (N parallel + P series = NOR.)" },
  { ch: 3, q: "Which expression equals <code>(A + B')'</code>?",
    o: ["A'B", "A' + B", "AB'", "A'B'"], a: 0,
    why: "DeMorgan: (X + Y)' = X'Y'. So (A + B')' = A'·(B')' = <b>A'B</b>." },
  { ch: 3, q: "A decoder has 4 inputs. How many outputs does it have, and how many are 1 at a time?",
    o: ["4 outputs, one is 1", "8 outputs, one is 1", "16 outputs, four are 1", "16 outputs, exactly one is 1"], a: 3,
    why: "An n-input decoder has 2<sup>n</sup> outputs, and exactly one is asserted (the one matching the input pattern). 2⁴ = 16." },
  { ch: 3, q: "A 4-to-1 MUX has data inputs I0 = 0, I1 = 1, I2 = 1, I3 = 0 and select lines S1S0 = AB. What function of A and B does it output?",
    o: ["AND", "XOR", "OR", "XNOR"], a: 1,
    why: "AB = 00 → 0, 01 → 1, 10 → 1, 11 → 0. The output is 1 when the inputs differ: <b>XOR</b>." },
  { ch: 3, q: "F(A,B,C) = 1 only for minterms 0, 2, 4 and 6. Which is the simplest expression for F?",
    o: ["A'", "A'C'", "C'", "AB + C'"], a: 2,
    why: "Minterms 0, 2, 4, 6 = 000, 010, 100, 110. Every one has C = 0, and A and B take all values, so F = <b>C'</b>." },
  { ch: 3, q: "A memory has 12 address bits and 16-bit addressability. What is its total size?",
    o: ["8 KB", "4 KB", "16 KB", "192 bytes"], a: 0,
    why: "2¹² = 4096 locations × 16 bits (2 bytes) = 8192 bytes = <b>8 KB</b>. Address bits set the number of locations; addressability is the bits per location." },
  { ch: 3, q: "An FSM has 3 state bits and 2 input bits. How many rows are in its complete encoded next-state table?",
    o: ["32", "5", "12", "8"], a: 0,
    why: "One row per combination of current state and input: 2<sup>3+2</sup> = 2⁵ = <b>32</b>." },
  // ---------- Chapter 4 ----------
  { ch: 4, q: "During the FETCH phase, the MAR is loaded with:",
    o: ["the IR", "the PC", "PC + 1", "the MDR"], a: 1,
    why: "FETCH: MAR ← PC and PC ← PC + 1; then MDR ← M[MAR]; then IR ← MDR. The MAR gets the PC <i>before</i> it's incremented." },
  { ch: 4, q: "Which instruction makes exactly <b>two</b> memory accesses, counting its own fetch?",
    o: ["LEA", "ADD", "LDI", "LDR"], a: 3,
    why: "LDR: fetch + 1 data read = 2. ADD and LEA make only the fetch (1); LEA computes an address but never reads memory. LDI makes 3 (fetch, pointer, data)." },
  { ch: 4, q: "For <code>ADD R1, R2, R3</code>, which instruction-cycle phase does nothing?",
    o: ["Evaluate Address", "Decode", "Fetch Operands", "Execute"], a: 0,
    why: "ADD doesn't touch memory, so there's no address to evaluate. Its operands come from registers (Fetch Operands), the ALU adds (Execute), and R1 is written (Store Result)." },
  { ch: 4, q: "Which pair of registers forms the interface between the processor and memory?",
    o: ["PC and IR", "R6 and R7", "MAR and MDR", "KBSR and KBDR"], a: 2,
    why: "The MAR holds the address being accessed; the MDR holds the data being read or written." },
  // ---------- Chapter 5 ----------
  { ch: 5, q: "Encode <code>AND R3, R4, #-1</code> in hex.",
    o: ["x571F", "x573F", "x5B3F", "x573E"], a: 1,
    why: "0101 | 011 | 100 | 1 | 11111 → 0101 0111 0011 1111 = <b>x573F</b>." },
  { ch: 5, q: "Which instruction is <code>x6A7E</code>?",
    o: ["STR R5, R1, #-2", "LDR R1, R5, #-2", "LDR R5, R1, #-2", "LDR R5, R1, #62"], a: 2,
    why: "0110 101 001 111110: opcode 0110 = LDR, DR = R5, BaseR = R1, offset6 = 111110 = −2 (sign-extended)." },
  { ch: 5, q: "A <code>BRn</code> instruction is at x3010 and should branch to x3008. What is its machine code?",
    o: ["x09F7", "x09F8", "x0BF7", "x01F7"], a: 0,
    why: "Offset = target − (PC + 1) = x3008 − x3011 = −9 = 1 1111 0111 (9 bits). With n = 1: 0000 100 111110111 = <b>x09F7</b>. (x09F8 means you forgot the PC is already incremented.)" },
  { ch: 5, q: "Which instruction does NOT change the condition codes?",
    o: ["LDR", "NOT", "LDI", "ST"], a: 3,
    why: "The CC-setting instructions are ADD, AND, NOT, LD, LDI and LDR (plus LEA in some editions of the book). Stores (ST, STI, STR) write memory and leave N/Z/P unchanged, as do BR, JMP, JSR and TRAP." },
  { ch: 5, q: "PTR is at x3020. M[x3020] = x4000 and M[x4000] = x00AB. After <code>LDI R2, PTR</code> (located at x301F), R2 = ?",
    o: ["x3020", "x4000", "x00AB", "x301F"], a: 2,
    why: "LDI reads the <i>pointer</i> at PTR (x4000), then reads the data at that address: x00AB. (LEA would give x3020; LD would give x4000.)" },
  { ch: 5, q: "<code>LEA R1, #5</code> is located at x4000. After it executes, R1 = ?",
    o: ["x4005", "M[x4006]", "x0005", "x4006"], a: 3,
    why: "LEA puts an <i>address</i> in R1: incremented PC + offset = x4001 + 5 = x4006. It never reads memory." },
  { ch: 5, q: "How far from its base register can an LDR instruction reach?",
    o: ["−16 to +15", "−32 to +31", "−256 to +255", "−1024 to +1023"], a: 1,
    why: "LDR and STR use offset6: −32…+31. (imm5 = −16…15, PCoffset9 = −256…255, PCoffset11 = −1024…1023.)" },
  { ch: 5, q: "Which instruction can transfer control to an address 2000 locations away from itself?",
    o: ["BRnzp LABEL", "JSR LABEL", "JMP R2 (R2 holds the target)", "LEA R7, LABEL"], a: 2,
    why: "JMP uses a full 16-bit address in a register, so it can reach anywhere. BR reaches ±256 and JSR reaches ±1024. LEA doesn't change the PC." },
  // ---------- Chapter 6 ----------
  { ch: 6, q: "Which fragment computes R1 = R2 OR R3? (R2 and R3 may be changed.)",
    code: "; Fragment I              ; Fragment II\nAND R1, R2, R3            NOT R2, R2\nNOT R1, R1                NOT R3, R3\n                          AND R1, R2, R3\n                          NOT R1, R1\n; Fragment III            ; Fragment IV\nNOT R2, R2                NOT R1, R2\nNOT R3, R3                AND R1, R1, R3\nAND R1, R2, R3            NOT R1, R1",
    o: ["I", "II", "III", "IV"], a: 1,
    why: "DeMorgan: A OR B = NOT(NOT A AND NOT B). That takes 4 instructions (II). I is NAND, III is NOR, and IV gives R2 OR (NOT R3)." },
  { ch: 6, q: "What is R3 when this loop exits?",
    code: "      AND R2, R2, #0\n      ADD R2, R2, #12\n      AND R3, R3, #0\nLOOP  ADD R3, R3, #1\n      ADD R2, R2, #-4\n      BRp LOOP",
    o: ["2", "4", "3", "The loop never exits"], a: 2,
    why: "R2: 12 → 8 (P, loop again) → 4 (P, loop again) → 0 (Z, exit). The body runs 3 times, so R3 = 3." },
  { ch: 6, q: "Which fragment branches to SAME <b>only</b> when R1 equals R2? (R4 may be changed.)",
    code: "; Fragment I              ; Fragment II\nNOT R4, R2                ADD R4, R1, R2\nADD R4, R4, R1            BRz SAME\nBRz SAME\n; Fragment III            ; Fragment IV\nNOT R4, R2                NOT R4, R2\nADD R4, R4, #1            ADD R4, R4, #1\nADD R4, R4, R1            ADD R4, R4, R1\nBRnp SAME                 BRz SAME",
    o: ["I", "II", "III", "IV"], a: 3,
    why: "Compute R1 − R2 (NOT, +1, ADD) and branch on Z. I forgets the +1, so it tests R1 = R2 + 1. II tests R1 + R2 = 0. III branches when they're <i>different</i>." },
  // ---------- Chapter 7 ----------
  { ch: 7, q: "What address does the symbol table give for N?",
    code: "     .ORIG x4000\n     LD   R1, N\n     ADD  R1, R1, #-1\n     HALT\nMSG  .STRINGZ \"Hi\\n\"\nARR  .BLKW #5\nN    .FILL #3\n     .END",
    o: ["x400B", "x400C", "x400D", "x400A"], a: 1,
    why: "3 instructions: x4000–x4002. MSG holds 'H', 'i', '\\n' + null = 4 words (x4003–x4006); \\n is ONE character. ARR = 5 words (x4007–x400B). N = <b>x400C</b>." },
  { ch: 7, q: "Which line causes an assembler error?",
    o: ["ADD R1, R2, #-16", "AND R0, R0, #15", "LDR R3, R4, #31", "ADD R1, R2, #20"], a: 3,
    why: "imm5 holds −16…+15, so #20 can't be encoded. The other three are exactly at their limits, which is legal." },
  { ch: 7, q: "What does the first pass of the LC-3 assembler produce?",
    o: ["The object (machine-code) file", "The TRAP vector table", "The symbol table", "A list of run-time errors"], a: 2,
    why: "Pass 1 walks the program with a location counter and records every label's address. Pass 2 uses that table to generate machine code. Two passes are needed because of forward references." },
  { ch: 7, q: "A program contains <code>LD R2, VALUE</code>, but VALUE is never defined. What happens?",
    o: ["The assembler reports an error (undefined label)", "It assembles with offset 0", "It loads x0000 at run time", "The program halts at run time"], a: 0,
    why: "The assembler can't compute an offset for a label that isn't in the symbol table, so assembly fails." },
  // ---------- Chapter 8 ----------
  { ch: 8, q: "Which fragment correctly waits for the display and then prints the character in R0? (DSR .FILL xFE04, DDR .FILL xFE06)",
    code: "; Fragment I              ; Fragment II\nPOLL LDI R1, DSR          POLL LDI R1, DSR\n     BRzp POLL                 BRn  POLL\n     STI  R0, DDR              STI  R0, DDR\n; Fragment III            ; Fragment IV\nPOLL LD   R1, DSR          POLL LDI R1, DSR\n     BRzp POLL                 BRzp POLL\n     STI  R0, DDR              ST   R0, DDR",
    o: ["I", "II", "III", "IV"], a: 0,
    why: "Ready = DSR[15] = 1, which reads as negative, so loop while ≥ 0 (BRzp). Access the device through the pointer with LDI/STI. II loops while ready. III loads the constant xFE04, not the status register. IV overwrites the DDR pointer word in your own program instead of writing to the display." },
  // ---------- Chapter 9 ----------
  { ch: 9, q: "<code>TRAP x21</code> is located at x3007. Right after it executes (before the service routine's first instruction):",
    o: ["R7 = x3007, PC = x0021", "R7 = x3008, PC = M[x0021]", "R7 = x3008, PC = x0021", "R7 = M[x0021], PC = x3008"], a: 1,
    why: "TRAP saves the incremented PC (the return address) in R7, then loads the PC from the trap vector table entry: PC ← M[x0021]." },
  { ch: 9, q: "Which TRAP routine prints a prompt, reads one character and echoes it to the screen?",
    o: ["GETC (x20)", "OUT (x21)", "PUTS (x22)", "IN (x23)"], a: 3,
    why: "IN prompts, reads and echoes, and the character ends up in R0. GETC reads into R0 with no prompt and <i>no echo</i>." },
  { ch: 9, q: "What is the difference between <code>JSRR R3</code> and <code>JMP R3</code>?",
    o: ["JSRR saves the return address in R7; JMP does not", "JMP saves the return address in R7; JSRR does not", "JSRR uses a PC-relative offset; JMP uses a register", "There is no difference"], a: 0,
    why: "Both jump to the address in R3, but JSRR first sets R7 ← PC (incremented) so the subroutine can RET." },
  // ---------- Chapter 10 ----------
  { ch: 10, q: "An interrupt service routine that interrupted a <b>user</b> program executes RTI. What happens?",
    o: ["The PC is loaded from R7", "Only the PC is popped from the stack", "R0–R7 are restored automatically", "The PC and PSR are popped from the supervisor stack, and R6 switches back to the user stack (Saved.SSP ← R6, R6 ← Saved.USP)"], a: 3,
    why: "The interrupt pushed the PSR, then the PC, onto the supervisor stack. RTI pops the PC, then the PSR. Since the PSR says user mode, the stack pointers are swapped back. General registers are <i>not</i> saved automatically; the ISR must save any it uses." },
  // ---------- Part B: Program 1 ----------
  { ch: "P1", q: "What is the final value stored in COUNT?",
    o: ["2", "3", "4", "7"], a: 1,
    why: "The loop walks the string until the null. R4 = char − 'A' is zero only for 'A', and BRnp skips the increment otherwise. So it counts the A's in BANANAS: <b>3</b>." },
  { ch: "P1", q: "What address does the symbol table give for COUNT?",
    o: ["x3014", "x3013", "x3015", "x3016"], a: 2,
    why: "12 instructions: x3000–x300B. NEGA = x300C. WORD = x300D, holding 7 characters + null = 8 words (x300D–x3014). COUNT = <b>x3015</b>." },
  { ch: "P1", q: "What is the machine code for <code>BRnzp LOOP</code>?",
    o: ["x0FF9", "x0FFA", "x0EF9", "x0FF8"], a: 0,
    why: "LOOP = x3003 and BRnzp is at x3009. Offset = x3003 − x300A = −7 = 1 1111 1001. 0000 111 111111001 = <b>x0FF9</b>." },
  { ch: "P1", q: "If <code>BRnp NEXT</code> is changed to <code>BRz NEXT</code>, what is the final COUNT?",
    o: ["3", "4", "7", "0"], a: 1,
    why: "Now it skips the increment when the character IS 'A' and counts every other character: B, N, N, S = <b>4</b>." },
  // ---------- Part B: Program 2 ----------
  { ch: "P2", q: "What is the final value stored in ANS?",
    o: ["10", "5", "20", "15"], a: 3,
    why: "TRIPLE copies R0 (5) to R1, DOUBLE makes R0 = 10, then R0 = 10 + 5 = <b>15</b>." },
  { ch: "P2", q: "While DOUBLE is executing, what is R7?",
    o: ["x3004", "x300C", "x300B", "x3012"], a: 1,
    why: "TRIPLE starts at x3006, so <code>JSR DOUBLE</code> is at x300B and R7 = x300C (the address of the next instruction). The original return address x3004 is safe on the stack." },
  { ch: "P2", q: "While DOUBLE is executing, what are R6 and M[x4FFF]?",
    o: ["R6 = x4FFE, M[x4FFF] = x3004", "R6 = x5000, M[x4FFF] = x3004", "R6 = x4FFE, M[x4FFF] = x300C", "R6 = x4FFF, M[x4FFF] = x3004"], a: 0,
    why: "R6 starts at x5000. The first push stores R7 (x3004, the return to main) at x4FFF; the second stores R1 at x4FFE. R6 points at the last item pushed: x4FFE." },
  { ch: "P2", q: "Suppose TRIPLE no longer pushes and pops R7 (those four lines are removed). What happens?",
    o: ["It works the same; ANS = 15", "The assembler reports an error", "TRIPLE's RET jumps back to the instruction after JSR DOUBLE, so the program never reaches HALT", "TRIPLE's RET returns to x3000"], a: 2,
    why: "JSR DOUBLE overwrites R7. Without the saved copy, TRIPLE's RET goes back into TRIPLE and repeats forever. This is the nested-call bug; a TRAP inside a subroutine causes it too." },
  // ---------- Part B: Program 3 ----------
  { ch: "P3", q: "What is displayed?",
    o: ["PACKS!", "PCS", "AKS!", "PCS!"], a: 1,
    why: "<code>ADD R1, R1, #2</code> skips every other character: index 0 'P', 2 'C', 4 'S', then index 6 is the null, so it stops. Output: <b>PCS</b>." },
  { ch: "P3", q: "Why does the program use <code>LDI R2, DSR</code> instead of <code>LD R2, DSR</code>?",
    o: ["LD cannot reach the label DSR", "LDI is faster", "DSR holds the address xFE04. LDI reads the status register at that address; LD would just load the number xFE04", "LD would clear the ready bit"], a: 2,
    why: "The device register lives at xFE04, far beyond PCoffset9 range. So the program stores its address with .FILL and goes through it with LDI/STI." },
  { ch: "P3", q: "What is the machine code for <code>LDI R2, DSR</code>?",
    o: ["xA404", "x2405", "xA406", "xA405"], a: 3,
    why: "POLL (the LDI) is at x3003 and DSR is at x3009. Offset = x3009 − x3004 = 5. 1010 010 000000101 = <b>xA405</b>." },
  { ch: "P3", q: "This program is rewritten to use interrupt-driven output. Which statement is TRUE?",
    o: ["DSR bit 14 (interrupt enable) must be set to 1, and the service routine ends with RTI", "The program must still poll DSR before every character", "The service routine ends with RET", "The display interrupts whenever DSR[15] = 0"], a: 0,
    why: "A device requests an interrupt when Ready (bit 15) = 1 AND IE (bit 14) = 1 and its priority beats the current one. ISRs return with RTI, which restores the PC and PSR." }
  ]
};
