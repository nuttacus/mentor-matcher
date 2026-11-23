# Mentor Matcher

A small browser app that matches available students with mentors based on shared skills.

## How matching works

For each available student, in the order shown in the student list, the app counts how many skills they share with each mentor. It chooses the mentor with the most shared skills and stops after finding up to five matches. Students without a shared skill are skipped. A mentor may be selected more than once.

This is a greedy, local choice: each student gets their best-looking mentor without considering how that choice affects the other students. It is not guaranteed to maximize the total number of shared skills across all matches. A global assignment method such as the Hungarian algorithm could optimize a one-to-one matching, but that would require changing the current behavior so mentors cannot be reused.

## Add people

Use the form to add a student or mentor. Enter skills separated by commas. New students are marked available. The student and mentor lists are saved in this browser's `localStorage` and are restored on the next visit.

## Run it

Open `index.html` in a browser. There is nothing to install.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and form |
| `style.css` | Styling |
| `app.js` | Matching logic and browser storage |
