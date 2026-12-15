# Content schema (C++)

Every chapter is added to `window.CURRICULUM` from one file in `content/`.
The app (`js/app.js`) reads this data and renders the pages. Follow this schema
exactly; unknown fields are ignored, missing fields render nothing.

```js
window.CURRICULUM.add({
  id: 3,                       // number, unique, 1..27
  part: 1,                     // 1 = Fundamentals, 2 = OOP, 3 = Data structures
  title: "Selections",         // chapter title, exactly as in the table of contents
  subtitle: "One sentence that frames the chapter.",   // optional
  objectives: [                // 3-6 strings
    "Write boolean expressions with relational and logical operators.",
    "Build multi-way decisions with if, else if and switch."
  ],
  sections: [                  // 5-7 sections: this is the reading
    {
      id: "3.1",               // unique inside the chapter
      title: "Boolean Values and Relational Operators",
      body: [                  // array of strings; markdown-lite
        "A paragraph. Use **bold**, *italic*, `inline code`, and [links](url).",
        "- a bullet item\n- another bullet item",
        "| Operator | Meaning |\n| --- | --- |\n| `<` | less than |",
        "### A small subheading",
        "A blockquote:\n> Quoted rule or definition.",
        "```cpp\nint x = 3;   // fenced C++ works when the fences are on their own lines\n```"
      ],
      code: [                  // 0-3 complete programs
        {
          title: "Listing 3.1",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 5;\n    cout << (x < 10) << endl;\n    return 0;\n}",
          output: "1",            // exact stdout of the program
          stdin: ""               // values for cin, one per line
        }
      ],
      callout: {                // optional, one per section
        type: "note",           // note | tip | warning | key
        title: "Common error",
        text: "Text for the callout. Markdown-lite works here too."
      },
      walkthrough: {            // optional step-by-step trace
        title: "Tracing a two-way if",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 3;\n    if (x > 0) cout << \"positive\" << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { x: "3" }, note: "x is declared and set to 3." },
          { line: 6, vars: { x: "3" }, note: "3 > 0 is true, so the body runs." }
        ]
      },
      keypoints: ["A condition produces a bool.", "Indentation is for readers; braces define blocks."]
    }
  ],

  examples: [                   // 2-3 fully worked examples
    {
      title: "Testing leap years",
      statement: "Write a program that reports whether a year is a leap year.",
      approach: ["A year is a leap year when it is divisible by 4.", "But not when it is divisible by 100, unless also divisible by 400."],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int year = 2024;\n    bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;\n    cout << (leap ? \"leap year\" : \"not a leap year\") << endl;\n    return 0;\n}",
      output: "leap year",
      discussion: "Optional closing note about edge cases."
    }
  ],

  problems: [                   // 5-6 practice problems with hidden solutions
    {
      title: "Sort three numbers",
      level: 2,                 // 1 easy, 2 medium, 3 hard
      prompt: "Write a program that reads three numbers and prints them in order.",
      hint: "Compare the three values and swap them into place.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 3, b = 1, c = 2;\n    cout << a << \" \" << b << \" \" << c << endl;\n    return 0;\n}",
      output: "3 1 2",
      explain: "Explain the idea in one or two sentences."
    }
  ],

  quiz: [                       // 4-6 multiple-choice questions
    {
      q: "What is the value of `!(3 > 2)`?",
      options: ["true", "false", "3", "0"],
      answer: 1,
      explain: "3 > 2 is true, so !true is false."
    }
  ]
});
```

## Rules for every snippet

- A **complete program**: includes, `using namespace std;`, `int main()`, `return 0;`.
- Compile with `g++ -std=c++17`. Standard headers only — never `<bits/stdc++.h>`.
- The app compiles the program with real g++ and runs it, then shows stdout.
  Declare the exact stdout in `output` (no trailing blank line).
- Programs that read with `cin` must include `stdin` (values in reading order,
  one per line or space separated) and must match piped output. `cin` does not
  echo the typed text, so **end every prompt with `endl`**: print `"Enter radius:"`
  then read, so the output reads well without an echo.
- No deliberate compile errors and no undefined behaviour: initialise variables,
  stay inside array bounds, and do not divide by zero.
- Avoid values that depend on the library or the run: no printed `rand()` values,
  no `time()`, no addresses, no timings. Print derived facts instead.
- Output through `cout` only. Do not use `printf` and `cout` in the same program.

## File template

```js
window.CURRICULUM.add({ /* chapter */ });
window.CURRICULUM.add({ /* next chapter */ });
```

Use JS double-quoted strings with `\n` escapes. No backticks inside code strings.
