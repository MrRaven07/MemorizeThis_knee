# 033 — Typed answers: stray keys, slips and empty answers

- **Status:** answered (builder, pending manager review)
- **Asked by:** builder · **Date:** 2026-12-25

## Question
The owner reported: "in the maze and other input based games, putting random things generate an unexpected outcome". What should stray input do?

## Answer
(builder, pending manager review)

1. **Characters that can't be part of an answer are dropped as they're typed**, with a short note, and the caret stays in place. Digit fields keep digits and spaces, phone fields also `+ ( ) . -`, plates ignore punctuation when scoring.
2. **Enter on a completely empty answer does nothing**, and neither does a held Enter. Giving up is still possible: the button reads "Give up" while the answer is empty. Names & Faces keeps its own "leave empty to skip" rule (016).
3. **Maze arrow keys** are blocked with the same note. 008 allows only the two key sets, and letting them move the caret put later moves in the middle of the route.
4. **Maze accuracy** is how close the route got to the end, not how many steps it took. This replaces the old formula, where pacing back and forth could score 100%. Rounds already saved keep their old value.
5. **Walking off the maze** marks the last cell, as a route that stops short does.
