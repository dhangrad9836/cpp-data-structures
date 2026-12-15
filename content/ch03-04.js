/* Chapters 3-4 — Selections; mathematical functions, characters, and strings. */

window.CURRICULUM.add({
  id: 3,
  part: 1,
  title: "Selections",
  subtitle: "How a program chooses: booleans, comparisons, branches, and the switch statement.",
  objectives: [
    "Write boolean expressions with relational and logical operators.",
    "Explain short-circuit evaluation and show when it changes what runs.",
    "Build one-way, two-way, and multi-way decisions with if, else if, and switch.",
    "Avoid the classic selection bugs: = instead of ==, missing braces, and dangling else."
  ],
  sections: [
    {
      id: "3.1",
      title: "Boolean Values and Relational Operators",
      body: [
        "Up to now every value in our programs was a number or a piece of text. A decision needs a different kind of value: one that can be only true or false. C++ calls that type `bool`.",
        "A **relational operator** compares two values and produces a `bool`. There are six of them.",
        "| Operator | Meaning | Example | Result |\n| --- | --- | --- | --- |\n| `<` | less than | `3 < 5` | `true` |\n| `<=` | less than or equal | `5 <= 5` | `true` |\n| `>` | greater than | `3 > 5` | `false` |\n| `>=` | greater than or equal | `4 >= 5` | `false` |\n| `==` | equal to | `4 == 4` | `true` |\n| `!=` | not equal to | `4 != 4` | `false` |",
        "By default `cout` prints a `bool` as `1` or `0`. Add `cout << boolalpha;` once and every later `bool` prints as `true` or `false`. Both forms are useful: `0` and `1` are what the CPU actually stores, and `true` and `false` are what a reader wants to see.",
        "The equality operator is `==` with two signs. A single `=` assigns. This one-character difference is the most common source of bugs in beginner programs, and the compiler is not obliged to warn you.",
        "Relational operators also work on characters, because a `char` is a small integer. `'a' < 'b'` is true because the code for `a` (97) is smaller than the code for `b` (98). Chapter 4 uses this fact."
      ],
      code: [
        {
          title: "Listing 3.1",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 5;\n    cout << (x < 10) << endl;\n    cout << boolalpha;\n    cout << (x < 10) << \" \" << (x == 5) << \" \" << (x != 5) << endl;\n    cout << (x >= 5) << \" \" << (x <= 4) << endl;\n    return 0;\n}",
          output: "1\ntrue true false\ntrue false"
        }
      ],
      callout: {
        type: "warning",
        title: "= is not ==",
        text: "`if (x = 5)` assigns 5 to `x` and then tests 5, which is true. The branch always runs and `x` is silently changed. Write `if (x == 5)` when you mean a question."
      },
      keypoints: [
        "A comparison produces a `bool`, never a number you should do arithmetic on.",
        "`cout << boolalpha` switches the display to true and false.",
        "`==` asks a question; `=` changes a value."
      ]
    },
    {
      id: "3.2",
      title: "Logical Operators and Short-Circuit Evaluation",
      body: [
        "Three operators join `bool` values into larger conditions.",
        "| Operator | Name | True when |\n| --- | --- | --- |\n| `&&` | and | both sides are true |\n| `||` | or | at least one side is true |\n| `!` | not | its single operand is false |",
        "A range test needs `&&`. The mathematical form `0 < x < 10` compiles in C++, but it does not mean what it looks like: `0 < x` becomes a `bool`, and that `bool` is then compared with 10, which is always true. Write `x > 0 && x < 10`.",
        "`&&` and `||` **short-circuit**. If the left side already decides the answer, the right side is never evaluated. With `&&`, a false left side stops the test. With `||`, a true left side stops it. Listing 3.2 makes this visible with a function that prints before it answers.",
        "Short-circuiting is not a curiosity. It is the reason `if (count != 0 && total / count > 10)` is safe: when `count` is zero, the division is never reached.",
        "Precedence, highest first: `!`, then comparisons, then `&&`, then `||`. When in doubt, add parentheses; the reader will thank you."
      ],
      code: [
        {
          title: "Listing 3.2 — proving short-circuit evaluation",
          code: "#include <iostream>\nusing namespace std;\n\nbool noisy(const char* name, bool value) {\n    cout << \"evaluated \" << name << endl;\n    return value;\n}\n\nint main() {\n    cout << boolalpha;\n    cout << (noisy(\"a\", false) && noisy(\"b\", true)) << endl;\n    cout << (noisy(\"c\", true) || noisy(\"d\", false)) << endl;\n    return 0;\n}",
          output: "evaluated a\nfalse\nevaluated c\ntrue"
        }
      ],
      callout: {
        type: "tip",
        title: "Put the cheap test first",
        text: "In `if (ptr != nullptr && ptr->value > 0)` the null check must come first. Reversed, the program dereferences a null pointer before the test can protect it."
      },
      walkthrough: {
        title: "Two comparisons, one decision",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int score = 72;\n    bool pass = score >= 60;\n    bool excellent = score >= 90;\n    cout << boolalpha << pass << \" \" << excellent << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { score: "72" }, note: "`score` is created as an int with value 72." },
          { line: 6, vars: { score: "72", pass: "true" }, note: "72 >= 60 is true. A bool variable is one byte holding 1." },
          { line: 7, vars: { score: "72", pass: "true", excellent: "false" }, note: "72 >= 90 is false. Neither branch has run yet." },
          { line: 8, vars: { score: "72", pass: "true", excellent: "false" }, note: "boolalpha is set, then both values print as true and false." }
        ]
      },
      keypoints: [
        "`&&` needs both sides; `||` needs one; `!` flips a single value.",
        "Short-circuiting skips the right side when the left side decides the result.",
        "`0 < x < 10` is always true; write `x > 0 && x < 10`."
      ]
    },
    {
      id: "3.3",
      title: "if, if-else, and Multi-Way Decisions",
      body: [
        "An `if` statement runs a block when its condition is true. The grammar is small: `if (condition) statement`, and the statement may be a block in braces.",
        "Two-way decisions add `else`, which runs when the condition is false. Exactly one of the two blocks runs; never both, never neither.",
        "A **multi-way** decision chains `else if`. C++ tests the conditions from top to bottom and stops at the first true one. Order therefore matters: a general test placed above a specific one hides the specific case.",
        "Always write the braces, even for a single statement. Braces cost one line and remove a whole family of bugs, including the dangling-else trap in the next section.",
        "An integer can be used as a condition: zero means false and any other value means true. That is legal, and it is also how `if (cin >> x)` tests whether a read succeeded. Prefer an explicit comparison when the meaning is not obvious."
      ],
      code: [
        {
          title: "Listing 3.3 — a grade in words",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int score = 82;\n    if (score >= 90) {\n        cout << \"A\" << endl;\n    } else if (score >= 80) {\n        cout << \"B\" << endl;\n    } else if (score >= 70) {\n        cout << \"C\" << endl;\n    } else {\n        cout << \"F\" << endl;\n    }\n    return 0;\n}",
          output: "B"
        }
      ],
      walkthrough: {
        title: "Tracing a two-way if",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int temperature = 3;\n    if (temperature <= 0) {\n        cout << \"freezing\" << endl;\n    } else {\n        cout << \"above freezing\" << endl;\n    }\n    return 0;\n}",
        steps: [
          { line: 5, vars: { temperature: "3" }, note: "The variable holds 3 degrees." },
          { line: 6, vars: { temperature: "3" }, note: "3 <= 0 is false, so the true block is skipped and control moves to `else`." },
          { line: 9, vars: { temperature: "3" }, note: "The else block runs and prints the message." }
        ]
      },
      callout: {
        type: "note",
        title: "Order the chain from specific to general",
        text: "If `score >= 70` came before `score >= 90`, then 95 would be reported as a C. The first true test wins."
      },
      keypoints: [
        "`if` tests once; `else` covers every other case.",
        "An `else if` chain stops at the first true condition, so order matters.",
        "Use braces even for one statement."
      ]
    },
    {
      id: "3.4",
      title: "Nested Decisions and the Dangling Else",
      body: [
        "A block can contain another `if`. This is **nesting**, and it is how you express a decision that depends on another decision: first test the year, then test its century.",
        "Nesting has one famous trap. An `else` belongs to the nearest unmatched `if`, no matter how the code is indented. Indentation is for people; the compiler only follows braces.",
        "Read this fragment carefully. The indentation suggests that `else` pairs with the outer `if`, but it pairs with the inner one. When `x` is -5, nothing prints at all, although the author expected `not positive`.",
        "```cpp\nif (x > 0)\n    if (x > 10) cout << \"big\" << endl;\nelse\n    cout << \"not positive\" << endl;\n```",
        "Braces remove the ambiguity: brace the inner `if` and the `else` can only belong to the outer one.",
        "Deep nesting quickly becomes hard to read. When the inner `if` is the only thing in the outer block, merge the conditions with `&&`. Two conditions joined by `&&` say the same thing as two nested `if` statements, with less indentation."
      ],
      code: [
        {
          title: "Listing 3.4 — a leap year, three tests deep",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int year = 1900;\n    if (year % 4 == 0) {\n        if (year % 100 == 0) {\n            if (year % 400 == 0) {\n                cout << \"leap year\" << endl;\n            } else {\n                cout << \"not a leap year\" << endl;\n            }\n        } else {\n            cout << \"leap year\" << endl;\n        }\n    } else {\n        cout << \"not a leap year\" << endl;\n    }\n    return 0;\n}",
          output: "not a leap year"
        }
      ],
      callout: {
        type: "tip",
        title: "Flatten when you can",
        text: "The nested leap-year test is the same as one condition: `(year % 4 == 0 && year % 100 != 0) || year % 400 == 0`. Fewer levels of indentation make the rule easier to check."
      },
      keypoints: [
        "An `else` binds to the nearest unmatched `if`.",
        "Braces decide the meaning; indentation only suggests it.",
        "Nesting is for genuine dependencies; otherwise join conditions with `&&`."
      ]
    },
    {
      id: "3.5",
      title: "The switch Statement",
      body: [
        "When one value is compared with several constants, `switch` reads better than a long `else if` chain.",
        "A `switch` takes an integer, `char`, or `enum` value and jumps to the matching `case` label. Each label must be a constant expression. Strings cannot be used; a chain of `if (name == \"Ada\")` tests is the alternative.",
        "`break` ends the `switch`. Without it, execution **falls through** into the next case, running that block too. This is occasionally useful (two labels sharing one action) and usually a bug, so write `break` by habit.",
        "`default` handles every value that no case names. Put it last, and use it for the error message or the general case.",
        "Reach for `switch` when you test one value against a fixed set of labels. Reach for `if` when the tests are ranges, mixed types, or conditions joined by `&&`."
      ],
      code: [
        {
          title: "Listing 3.5 — switch with break",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    char grade = 'B';\n    switch (grade) {\n        case 'A':\n            cout << \"excellent\" << endl;\n            break;\n        case 'B':\n            cout << \"good\" << endl;\n            break;\n        case 'C':\n            cout << \"passing\" << endl;\n            break;\n        default:\n            cout << \"not passing\" << endl;\n    }\n    return 0;\n}",
          output: "good"
        },
        {
          title: "Listing 3.6 — fall-through on purpose",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int day = 6;\n    switch (day) {\n        case 6:\n            cout << \"Saturday\" << endl;\n        case 0:\n            cout << \"Sunday\" << endl;\n            break;\n        default:\n            cout << \"Weekday\" << endl;\n    }\n    return 0;\n}",
          output: "Saturday\nSunday"
        }
      ],
      walkthrough: {
        title: "Following the fall-through",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int day = 6;\n    switch (day) {\n        case 6:\n            cout << \"Saturday\" << endl;\n        case 0:\n            cout << \"Sunday\" << endl;\n            break;\n        default:\n            cout << \"Weekday\" << endl;\n    }\n    return 0;\n}",
        steps: [
          { line: 5, vars: { day: "6" }, note: "The selector value is 6." },
          { line: 6, vars: { day: "6" }, note: "`switch` compares day with each case label and jumps to `case 6`." },
          { line: 8, vars: { day: "6" }, note: "The label block prints Saturday. There is no `break`, so execution does not leave the switch." },
          { line: 10, vars: { day: "6" }, note: "Control falls into `case 0` and prints Sunday." },
          { line: 11, vars: { day: "6" }, note: "`break` ends the switch here, so `default` is skipped." }
        ]
      },
      callout: {
        type: "warning",
        title: "A forgotten break is not an error",
        text: "The compiler accepts a missing `break`. Add `-Wall` and g++ warns `this statement may fall through`, which is why the warning flag earns its place."
      }
    },
    {
      id: "3.6",
      title: "The Conditional Operator and Selection Pitfalls",
      body: [
        "A small decision that produces a value can be written as an expression: `condition ? valueIfTrue : valueIfFalse`. It is called the **conditional operator**, and it is the only operator in C++ that takes three operands.",
        "`int larger = (a > b) ? a : b;` is shorter than an `if` that assigns to one variable. Use it when both outcomes are short expressions. Use `if` when either outcome needs several statements.",
        "Four mistakes account for most selection bugs.",
        "1. `=` where `==` was intended, which assigns instead of comparing and is usually true.",
        "2. Omitting braces, which lets an `else` attach to the wrong `if`.",
        "3. Comparing floating-point values with `==`. Use a tolerance: `fabs(a - b) < 1e-9`.",
        "4. Writing a condition that is always true, such as `if (x >= 0 || x < 0)`, or a chain whose order hides a case.",
        "Compiling with `-Wall -Wextra` catches several of these. Reading the condition out loud as a sentence catches the rest."
      ],
      code: [
        {
          title: "Listing 3.7 — the conditional operator",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 7, b = 3;\n    int larger = (a > b) ? a : b;\n    cout << \"larger: \" << larger << endl;\n    cout << (a % 2 == 0 ? \"even\" : \"odd\") << endl;\n    return 0;\n}",
          output: "larger: 7\nodd"
        }
      ],
      callout: {
        type: "note",
        title: "Precedence of ?:",
        text: "`?:` sits below comparison and above assignment. `x = cond ? 1 : 2;` therefore assigns the chosen value, while `cond ? x = 1 : x = 2` is a syntax puzzle. Parenthesise."
      },
      keypoints: [
        "`condition ? a : b` is an expression; it produces a value.",
        "Prefer `if` when either branch needs more than one statement.",
        "Compare doubles with a tolerance, not with `==`."
      ]
    }
  ],
  examples: [
    {
      title: "Sort three numbers with swaps",
      statement: "Given three integers, print them in ascending order without using an array or a library sort.",
      approach: [
        "Compare the first two; if they are out of order, swap them.",
        "Compare the second and third the same way, which lifts the largest value to the end.",
        "Compare the first two once more, because the first two may still be out of order.",
        "Three comparisons are always enough for three values."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 3, b = 1, c = 2;\n    if (a > b) { int t = a; a = b; b = t; }\n    if (b > c) { int t = b; b = c; c = t; }\n    if (a > b) { int t = a; a = b; b = t; }\n    cout << a << \" \" << b << \" \" << c << endl;\n    return 0;\n}",
      output: "1 2 3",
      discussion: "Each block needs its own temporary variable. Writing `a = b; b = a;` loses the old value of `a`, so both variables end up holding the same number."
    },
    {
      title: "Body mass index categories",
      statement: "Read a weight in kilograms and a height in metres, then print the BMI to one decimal and its category.",
      approach: [
        "Compute `bmi = weight / (height * height)`.",
        "Print it with `fixed` and one decimal digit.",
        "Test the categories from smallest to largest with an `else if` chain."
      ],
      code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double weight, height;\n    cout << \"Enter weight in kg and height in m:\" << endl;\n    cin >> weight >> height;\n    double bmi = weight / (height * height);\n    cout << fixed << setprecision(1) << \"BMI: \" << bmi << endl;\n    if (bmi < 18.5) {\n        cout << \"underweight\" << endl;\n    } else if (bmi < 25) {\n        cout << \"normal\" << endl;\n    } else if (bmi < 30) {\n        cout << \"overweight\" << endl;\n    } else {\n        cout << \"obese\" << endl;\n    }\n    return 0;\n}",
      stdin: "70 1.75",
      output: "Enter weight in kg and height in m:\nBMI: 22.9\nnormal",
      discussion: "The prompt ends with `endl`, so the typed values do not mash into the result. The chain tests `< 25` without testing `>= 18.5`, because earlier branches already handled every smaller value."
    },
    {
      title: "A two-digit lottery guess",
      statement: "The winning number is 42. Read a two-digit guess. Award 10000 for an exact match, 3000 when both digits match in a different order, 1000 for one matching digit, and nothing otherwise.",
      approach: [
        "Compare the whole number first.",
        "Then compare the digits crossed over to detect the reversed match.",
        "Finally test each digit against each digit of the winner.",
        "Order the tests from the best prize to the worst."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int guess;\n    cout << \"Enter a two-digit number:\" << endl;\n    cin >> guess;\n    int lottery = 42;\n    if (guess == lottery) {\n        cout << \"Exact match: 10000\" << endl;\n    } else if (guess / 10 == lottery % 10 && guess % 10 == lottery / 10) {\n        cout << \"Both digits, reversed: 3000\" << endl;\n    } else if (guess / 10 == lottery / 10 || guess / 10 == lottery % 10 ||\n               guess % 10 == lottery / 10 || guess % 10 == lottery % 10) {\n        cout << \"One digit: 1000\" << endl;\n    } else {\n        cout << \"No prize\" << endl;\n    }\n    return 0;\n}",
      stdin: "24",
      output: "Enter a two-digit number:\nBoth digits, reversed: 3000",
      discussion: "The reversal test must come before the single-digit test, or 24 would win only 1000. Integer division and remainder recover the two digits, a trick Chapter 5 reuses."
    }
  ],
  problems: [
    {
      title: "The sign of a number",
      level: 1,
      prompt: "Write a program that prints `negative`, `zero`, or `positive` for the integer -7.",
      hint: "Test zero before you test the sign, because zero is neither positive nor negative.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = -7;\n    if (n < 0) {\n        cout << \"negative\" << endl;\n    } else if (n == 0) {\n        cout << \"zero\" << endl;\n    } else {\n        cout << \"positive\" << endl;\n    }\n    return 0;\n}",
      output: "negative",
      explain: "Three cases need two tests. Putting `n > 0` first would also work, but `n < 0` reads in the order a person thinks about it."
    },
    {
      title: "Even or odd from input",
      level: 1,
      prompt: "Read an integer and print `even` or `odd`. Use the remainder operator. Test with 17 and with 0.",
      hint: "`n % 2 == 0` is true exactly for even numbers, including 0.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cout << \"Enter an integer:\" << endl;\n    cin >> n;\n    if (n % 2 == 0) {\n        cout << \"even\" << endl;\n    } else {\n        cout << \"odd\" << endl;\n    }\n    return 0;\n}",
      stdin: "17",
      output: "Enter an integer:\nodd",
      explain: "For negative odd numbers the remainder is negative in C++, but it is still not zero, so the test is correct for every int."
    },
    {
      title: "Leap year in one condition",
      level: 2,
      prompt: "Rewrite the nested leap-year test of Listing 3.4 as a single boolean expression. Test the years 1900, 2000, and 2023 in one program.",
      hint: "A year is leap when it is divisible by 4 and not by 100, or when it is divisible by 400.",
      solution: "#include <iostream>\nusing namespace std;\n\nbool isLeap(int year) {\n    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;\n}\n\nint main() {\n    int years[] = {1900, 2000, 2023};\n    for (int i = 0; i < 3; i++) {\n        cout << years[i] << \" \" << (isLeap(years[i]) ? \"leap\" : \"common\") << endl;\n    }\n    return 0;\n}",
      output: "1900 common\n2000 leap\n2023 common",
      explain: "`&&` binds tighter than `||`, so the parentheses are optional here; they are still worth writing because the rule has two parts."
    },
    {
      title: "Grade to words with switch",
      level: 2,
      prompt: "Read a letter grade with `cin` and print a phrase with a `switch`: A is `excellent`, B is `good`, C is `passing`, D or F is `retry`, anything else is `unknown grade`.",
      hint: "Two case labels can share one block when the first one falls through.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    char grade;\n    cout << \"Enter a letter grade:\" << endl;\n    cin >> grade;\n    switch (grade) {\n        case 'A':\n            cout << \"excellent\" << endl;\n            break;\n        case 'B':\n            cout << \"good\" << endl;\n            break;\n        case 'C':\n            cout << \"passing\" << endl;\n            break;\n        case 'D':\n        case 'F':\n            cout << \"retry\" << endl;\n            break;\n        default:\n            cout << \"unknown grade\" << endl;\n    }\n    return 0;\n}",
      stdin: "C",
      output: "Enter a letter grade:\npassing",
      explain: "The `case 'D':` label has no statements of its own, so it falls into `case 'F':` and both share one message. This is the useful side of fall-through."
    },
    {
      title: "The dangling else",
      level: 3,
      prompt: "For `x = -5` this program prints nothing, but the author expected `not positive`. Explain why, then repair it with braces so that non-positive numbers print `not positive`, numbers 1 to 10 print `small`, and 11 or more print `big`.\n\n```cpp\nif (x > 0)\n    if (x > 10) cout << \"big\" << endl;\nelse\n    cout << \"not positive\" << endl;\n```",
      hint: "Which `if` owns the `else`?",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = -5;\n    if (x > 0) {\n        if (x > 10) {\n            cout << \"big\" << endl;\n        } else {\n            cout << \"small\" << endl;\n        }\n    } else {\n        cout << \"not positive\" << endl;\n    }\n    return 0;\n}",
      output: "not positive",
      explain: "The `else` in the original belongs to the inner `if`, which sits inside the block of the outer `if`. With x = -5 the outer test fails, so the whole inner statement, including its else, is skipped. Braces around the inner `if` leave the `else` free to pair with the outer test."
    },
    {
      title: "Is it a triangle?",
      level: 2,
      prompt: "Read three side lengths. Print `triangle` when each side is shorter than the sum of the other two, otherwise `no triangle`. Test with 3 4 5 and with 1 2 3.",
      hint: "All three inequalities must hold at once, so join them with `&&`.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cout << \"Enter three sides:\" << endl;\n    cin >> a >> b >> c;\n    if (a + b > c && b + c > a && a + c > b) {\n        cout << \"triangle\" << endl;\n    } else {\n        cout << \"no triangle\" << endl;\n    }\n    return 0;\n}",
      stdin: "1 2 3",
      output: "Enter three sides:\nno triangle",
      explain: "1 + 2 > 3 is false, so 1 2 3 is a flat line, not a triangle. Testing only the first inequality would wrongly accept it."
    }
  ],
  quiz: [
    {
      q: "What does `cout << (5 > 3);` print, with no boolalpha?",
      options: ["true", "1", "5", "0"],
      answer: 1,
      explain: "A bool prints as an integer by default: 1 for true, 0 for false."
    },
    {
      q: "What is the value of `false && noisy()` where `noisy()` prints and returns true?",
      options: ["true, and noisy() runs", "false, and noisy() runs", "false, and noisy() does not run", "The program does not compile"],
      answer: 2,
      explain: "`&&` short-circuits: a false left side decides the result, so the right side is never evaluated."
    },
    {
      q: "Which expression tests that x is between 0 and 10, inclusive?",
      options: ["0 <= x <= 10", "0 <= x && x <= 10", "0 <= x || x <= 10", "0 <= x & x <= 10"],
      answer: 1,
      explain: "The first form compiles but is always true. `||` is always true too, and `&` is bitwise."
    },
    {
      q: "In `if (x > 0) if (x > 10) cout << \"big\"; else cout << \"small\";` which if owns the else?",
      options: ["The outer if", "The inner if", "Neither; it is a syntax error", "Both"],
      answer: 1,
      explain: "An else binds to the nearest unmatched if, so the outer if has no else at all."
    },
    {
      q: "What does this switch print for `grade = 'B'` when `case 'B'` has no `break`?",
      options: ["good only", "good and then the next case", "nothing", "a compile error"],
      answer: 1,
      explain: "Without break, execution falls through into the next case block."
    },
    {
      q: "Why is `if (d == 0.3)` a poor test after `double d = 0.1 + 0.2;`?",
      options: ["0.3 is not a double", "Binary floats cannot store 0.3 exactly, so d is close but not equal", "The if needs parentheses", "It is fine; doubles are exact"],
      answer: 1,
      explain: "Compare with a tolerance: `fabs(d - 0.3) < 1e-9`."
    }
  ]
});

window.CURRICULUM.add({
  id: 4,
  part: 1,
  title: "Mathematical Functions, Characters, and Strings",
  subtitle: "The library does the maths, characters are small integers, and strings are objects with methods.",
  objectives: [
    "Call functions from <cmath> and know when each one returns a double.",
    "Generate pseudo-random numbers and say why the sequence is not portable.",
    "Convert between characters and their numeric codes, and classify characters with <cctype>.",
    "Create, index, slice, join, search, and compare std::string objects.",
    "Format money and tables with fixed, setprecision, and setw."
  ],
  sections: [
    {
      id: "4.1",
      title: "The cmath Library",
      body: [
        "C++ ships a large library. The maths functions live in `<cmath>` and are already in the global namespace, so `sqrt(16.0)` works without `std::`.",
        "| Function | Meaning | Example | Result |\n| --- | --- | --- | --- |\n| `sqrt(x)` | square root | `sqrt(16.0)` | `4` |\n| `pow(a, b)` | a to the power b | `pow(2.0, 10)` | `1024` |\n| `ceil(x)` | smallest integer not below x | `ceil(2.1)` | `3` |\n| `floor(x)` | largest integer not above x | `floor(2.9)` | `2` |\n| `fabs(x)` | absolute value of a double | `fabs(-7.5)` | `7.5` |\n| `round(x)` | nearest integer, halves away from zero | `round(2.5)` | `3` |\n| `log(x)` | natural logarithm | `log(exp(1.0))` | `1` |",
        "All of these take and return `double`. `ceil` and `floor` return a `double` too, so `ceil(2.1)` prints `3`, not `3.0`, but it is still a floating-point value. Cast it if you need an `int`.",
        "There is no `PI` constant in the standard library. Two common ways to get one are `const double PI = 3.14159;` and `const double PI = acos(-1.0);`. The second has full double precision, because `acos(-1.0)` is exactly pi to the last bit the type can hold.",
        "`pow` is for real exponents. For small integer powers, plain multiplication is faster and exact: `x * x` beats `pow(x, 2)`. Trigonometry uses radians, not degrees: `sin(PI / 2)` is 1."
      ],
      code: [
        {
          title: "Listing 4.1",
          code: "#include <iostream>\n#include <cmath>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    cout << sqrt(16.0) << endl;\n    cout << pow(2.0, 10) << endl;\n    cout << ceil(2.1) << \" \" << floor(2.9) << endl;\n    cout << fabs(-7.5) << \" \" << round(2.5) << \" \" << round(-2.5) << endl;\n    const double PI = acos(-1.0);\n    cout << fixed << setprecision(4) << PI << endl;\n    return 0;\n}",
          output: "4\n1024\n3 2\n7.5 3 -3\n3.1416"
        }
      ],
      callout: {
        type: "warning",
        title: "sqrt of a negative number",
        text: "`sqrt(-1.0)` is not an error you can catch. It returns NaN (not a number), and every later calculation that touches it stays NaN. Test the input before you call it."
      },
      keypoints: [
        "Maths functions take and return `double`.",
        "There is no built-in PI; define a constant.",
        "Trigonometry works in radians."
      ]
    },
    {
      id: "4.2",
      title: "Random Numbers",
      body: [
        "A program that plays dice, shuffles cards, or simulates a queue needs random numbers. C++ offers two tools; this section covers the older and simpler one, which every C++ course uses first.",
        "`rand()` returns an integer between 0 and `RAND_MAX`. To get a value in a range, use the remainder: `rand() % 6` gives 0 to 5, so `rand() % 6 + 1` gives a die roll from 1 to 6.",
        "The sequence is not random at all: it is produced by a formula from an internal starting value. `srand(seed)` sets that start. With the same seed, the same sequence comes back, which is useful for testing.",
        "The sequence is also **library-specific**. The standard says nothing about which numbers `rand()` produces, so a program that prints them shows different output on another compiler. Never print raw random values in a book example. Print a fact that holds for every run: that all values are in range, or how many rolls were counted.",
        "For serious work, use `<random>`: `mt19937` is a high-quality generator and `uniform_int_distribution` maps its output to a range without the bias that `%` can introduce. `srand(time(0))` seeds from the clock, so each run differs; `srand(7)` makes a run reproducible."
      ],
      code: [
        {
          title: "Listing 4.2 — twenty dice rolls, facts only",
          code: "#include <iostream>\n#include <cstdlib>\nusing namespace std;\n\nint main() {\n    srand(7);\n    int inRange = 0;\n    int total = 0;\n    for (int i = 0; i < 20; i++) {\n        int die = rand() % 6 + 1;\n        if (die >= 1 && die <= 6) inRange++;\n        total += die;\n    }\n    cout << \"rolls: 20\" << endl;\n    cout << \"in range 1..6: \" << inRange << endl;\n    cout << \"total is between 20 and 120: \" << (total >= 20 && total <= 120) << endl;\n    return 0;\n}",
          output: "rolls: 20\nin range 1..6: 20\ntotal is between 20 and 120: 1"
        }
      ],
      callout: {
        type: "note",
        title: "Seed once, at the start",
        text: "Call `srand` one time in `main`. Calling it before every `rand()` restarts the sequence and produces the same value again and again."
      },
      keypoints: [
        "`rand() % n` gives 0 to n-1; add 1 for a die.",
        "The same seed gives the same sequence in one library, not across libraries.",
        "Print derived facts, not the raw values."
      ]
    },
    {
      id: "4.3",
      title: "Characters and ASCII",
      body: [
        "A `char` holds one character and occupies one byte. Inside the machine it is a small integer: the **character code**. On every system you will meet, the codes follow ASCII for the first 128 characters: `'A'` is 65, `'a'` is 97, `'0'` is 48, and a space is 32.",
        "`static_cast<int>('A')` gives the code 65, and `static_cast<char>(66)` gives `'B'`. Arithmetic on characters is therefore arithmetic on their codes, which is how the classic \u201cshift by one\u201d cipher works.",
        "The distance between an uppercase letter and the matching lowercase letter is 32: `'a' - 'A'` is 32. Writing `static_cast<char>(letter + 32)` is clever; writing `tolower(letter)` is clear. Prefer the clear version.",
        "`<cctype>` provides the tests and conversions you need most: `isalpha`, `isdigit`, `isspace`, `isupper`, `islower`, `toupper`, `tolower`. Each test returns an `int`: non-zero for true. Use it in a condition; do not compare it with 1.",
        "Escape sequences let you write characters that have no visible form: `'\\n'` newline, `'\\t'` tab, `'\\\\'` backslash, `'\\''` quote. A character literal uses single quotes; a string literal uses double quotes. `'a'` is a char, `\"a\"` is a string."
      ],
      code: [
        {
          title: "Listing 4.3",
          code: "#include <iostream>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    char letter = 'A';\n    cout << letter << \" is \" << static_cast<int>(letter) << endl;\n    cout << static_cast<char>(letter + 2) << endl;\n    char lower = static_cast<char>(tolower(letter));\n    cout << lower << \" is \" << static_cast<int>(lower) << endl;\n    cout << (isupper(letter) ? \"upper\" : \"not upper\") << endl;\n    cout << (isdigit('7') ? \"digit\" : \"not a digit\") << endl;\n    return 0;\n}",
          output: "A is 65\nC\na is 97\nupper\ndigit"
        }
      ],
      walkthrough: {
        title: "A character and its code",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    char c = 'A';\n    int code = static_cast<int>(c);\n    char next = static_cast<char>(code + 1);\n    cout << c << \" \" << code << \" \" << next << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { c: "'A'" }, note: "`c` is one byte holding the code 65. It displays as A." },
          { line: 6, vars: { c: "'A'", code: "65" }, note: "The cast copies the code into an int. No characters change." },
          { line: 7, vars: { c: "'A'", code: "65", next: "'B'" }, note: "65 + 1 is 66; the cast back to char gives the letter with code 66." },
          { line: 8, vars: { c: "'A'", code: "65", next: "'B'" }, note: "All three values print on one line: A 65 B." }
        ]
      },
      callout: {
        type: "tip",
        title: "Case conversion without the arithmetic",
        text: "`toupper(c)` and `tolower(c)` work for every letter the locale knows. `c - 32` only works for ASCII uppercase letters and silently breaks on punctuation."
      }
    },
    {
      id: "4.4",
      title: "The string Class",
      body: [
        "A C++ `string` is a class from `<string>`, not a built-in array. It owns its characters, knows its own length, and grows when you add to it.",
        "The essentials: `length()` or `size()` gives the number of characters; `s[i]` gives the character at index `i`, counting from 0; `substr(start, count)` returns a copy of part of the string; `+` joins two strings into a new one; `+=` appends in place.",
        "Indexing goes from 0 to `length() - 1`. Reading `s[length()]` is undefined behaviour, not an exception, and `s.at(length())` throws `out_of_range`, which is safer while you are learning.",
        "A `string` **literal** such as `\"hello\"` is a different type: a `const char` array ending with a zero byte. It converts to a `string` when needed, which is why `string s = \"hello\";` works. Two literals joined by `+` do not compile, because there is no `string` to start the addition.",
        "Characters in a `string` can be changed in place: `s[0] = 'H';`. Range-based `for (char c : s)` reads every character; `for (char &c : s)` gives a reference so you can change them."
      ],
      code: [
        {
          title: "Listing 4.4",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string city = \"Statesboro\";\n    cout << city.length() << endl;\n    cout << city[0] << city[4] << endl;\n    cout << city.substr(0, 5) << endl;\n    cout << city.substr(5) << endl;\n    string full = city + \", GA\";\n    cout << full << endl;\n    full += \"!\";\n    cout << full << endl;\n    return 0;\n}",
          output: "10\nSe\nState\nsboro\nStatesboro, GA\nStatesboro, GA!"
        }
      ],
      walkthrough: {
        title: "Indexes, slices, and copies",
        code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string word = \"Programming\";\n    string head = word.substr(0, 4);\n    cout << word.length() << \" \" << head << \" \" << word[3] << endl;\n    return 0;\n}",
        steps: [
          { line: 6, vars: { word: "\"Programming\"", head: "undefined" }, note: "`word` owns 11 characters. `head` is not initialised yet." },
          { line: 7, vars: { word: "\"Programming\"", head: "\"Prog\"" }, note: "`substr(0, 4)` copies four characters into a new string. `word` is unchanged." },
          { line: 8, vars: { word: "\"Programming\"", head: "\"Prog\"" }, note: "11, then Prog, then word[3], which is 'g'." }
        ]
      },
      callout: {
        type: "warning",
        title: "substr takes count, not end index",
        text: "`substr(2, 3)` means three characters starting at index 2. It is not the range 2 to 3. Read the second argument as a length."
      }
    },
    {
      id: "4.5",
      title: "Comparing and Searching Strings",
      body: [
        "`==` and `!=` compare two `string` objects by their characters, not by their addresses. `<`, `<=`, `>`, and `>=` compare them in dictionary order: `\"apple\" < \"banana\"` is true because `a` comes before `b`.",
        "`find(text)` returns the index of the first occurrence, or `string::npos` when the text is absent. `string::npos` is a special constant, not a usable index, so always test against it before you use the result.",
        "Related searches: `rfind` starts from the end, `find_first_of` looks for any character in a set, and `substr` cuts out the piece you found. Together they are enough to split a line into words.",
        "`cin >> s` reads one word and stops at the first space. To read a whole line, including spaces, use `getline(cin, line)`. Mixing the two needs care: after `cin >> n`, the newline the reader typed is still in the buffer, and the next `getline` returns an empty string. Read and discard that newline first.",
        "C-style strings, arrays of `char` ending with `'\\0'`, still appear in older code and in the C library. They cannot be compared with `==` (that compares pointers) and they do not know their length. Prefer `std::string` unless you must call a C API."
      ],
      code: [
        {
          title: "Listing 4.5",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string a = \"apple\", b = \"banana\";\n    cout << (a < b) << endl;\n    cout << (a == \"apple\") << endl;\n    cout << b.find(\"nan\") << endl;\n    cout << (b.find(\"xyz\") == string::npos) << endl;\n    string line;\n    cout << \"Enter your full name:\" << endl;\n    getline(cin, line);\n    cout << \"Hello, \" << line << endl;\n    return 0;\n}",
          stdin: "Ada Lovelace",
          output: "1\n1\n2\n1\nEnter your full name:\nHello, Ada Lovelace"
        }
      ],
      callout: {
        type: "warning",
        title: "After cin >>, the newline is still there",
        text: "`cin >> n` stops before the newline character. A following `getline` sees that newline as an empty line. Call `cin.ignore()` once, or read the whole line with `getline` and parse it."
      },
      keypoints: [
        "`find` returns `string::npos` when the text is missing.",
        "`getline` reads a whole line; `cin >>` reads one word.",
        "`std::string` compares by content; a `char` array compares by address."
      ]
    },
    {
      id: "4.6",
      title: "Formatting Output",
      body: [
        "Real output needs columns, decimals, and alignment. `<iomanip>` provides the tools, and they stay in effect until you change them.",
        "`fixed` makes floating-point output use fixed notation. `setprecision(2)` then means two digits **after** the decimal point, so 37.5 prints as `37.50`. Without `fixed`, `setprecision(2)` means two significant digits, and 37.5 prints as `38`, which surprises everyone once.",
        "`setw(n)` sets the width of the **next** output only, padding with spaces, so it must be repeated for every field. `setfill('0')` changes the padding character. `left` and `right` choose the side of the padding.",
        "Put all the settings in one line at the start of the output: `cout << fixed << setprecision(2);`. A format flag that leaks into the next section of output is a common bug.",
        "Widths apply to the value, not to its label. `cout << \"Total: \" << setw(8) << total` aligns numbers in a column when the labels are also aligned by their own `setw`."
      ],
      code: [
        {
          title: "Listing 4.6 — a small receipt",
          code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double price = 12.5;\n    int quantity = 3;\n    double total = price * quantity;\n    cout << fixed << setprecision(2);\n    cout << \"Total: \" << total << endl;\n    cout << \"Items: \" << setw(4) << quantity << endl;\n    cout << \"Per item: \" << setprecision(3) << total / quantity << endl;\n    cout << setprecision(2);\n    cout << left << setw(10) << \"Subtotal\" << right << setw(8) << total << endl;\n    return 0;\n}",
          output: "Total: 37.50\nItems:    3\nPer item: 12.500\nSubtotal     37.50"
        }
      ],
      callout: {
        type: "note",
        title: "setw is a one-shot",
        text: "`setprecision` and `fixed` persist for the rest of the program. `setw` applies to exactly one value, so write it before each field you want padded."
      }
    }
  ],
  examples: [
    {
      title: "Distance between two points",
      statement: "Compute the straight-line distance between (1, 2) and (4, 6) and print it with two decimals.",
      approach: [
        "The distance formula is the square root of the sum of the squared differences.",
        "Compute each difference once and multiply it by itself, which is exact and fast.",
        "Print with `fixed` and two decimals."
      ],
      code: "#include <iostream>\n#include <cmath>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double x1 = 1, y1 = 2, x2 = 4, y2 = 6;\n    double dx = x2 - x1;\n    double dy = y2 - y1;\n    double distance = sqrt(dx * dx + dy * dy);\n    cout << fixed << setprecision(2) << \"Distance: \" << distance << endl;\n    return 0;\n}",
      output: "Distance: 5.00",
      discussion: "The differences are computed before squaring, so the sign cannot matter. `pow(dx, 2)` would also work, but multiplication is clearer and faster for an integer power."
    },
    {
      title: "Counting the kinds of character in a line",
      statement: "Read one line of text and report how many letters, digits, and spaces it contains.",
      approach: [
        "Read the whole line with `getline`, because the text contains spaces.",
        "Walk the string once with a range-based loop.",
        "Classify each character with `<cctype>` and count in three variables."
      ],
      code: "#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string text;\n    cout << \"Enter a line of text:\" << endl;\n    getline(cin, text);\n    int letters = 0, digits = 0, spaces = 0;\n    for (char c : text) {\n        if (isalpha(c)) {\n            letters++;\n        } else if (isdigit(c)) {\n            digits++;\n        } else if (isspace(c)) {\n            spaces++;\n        }\n    }\n    cout << \"letters: \" << letters << endl;\n    cout << \"digits: \" << digits << endl;\n    cout << \"spaces: \" << spaces << endl;\n    return 0;\n}",
      stdin: "CS 101 is fun",
      output: "Enter a line of text:\nletters: 7\ndigits: 3\nspaces: 3",
      discussion: "The chain is exclusive: a character is counted once. `isalpha` receives a `char`, and passing a negative value is undefined, so cast to `unsigned char` if the input might contain bytes above 127."
    },
    {
      title: "Swapping the case of every letter",
      statement: "Change `Hello, World` so that uppercase letters become lowercase and lowercase letters become uppercase, leaving punctuation alone.",
      approach: [
        "Iterate with `char &c` so that changes reach the string itself.",
        "Test uppercase first, then lowercase; use `isupper` and `islower` rather than the 32 trick.",
        "Print the changed string."
      ],
      code: "#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string s = \"Hello, World\";\n    for (char &c : s) {\n        if (isupper(c)) {\n            c = static_cast<char>(tolower(c));\n        } else if (islower(c)) {\n            c = static_cast<char>(toupper(c));\n        }\n    }\n    cout << s << endl;\n    return 0;\n}",
      output: "hELLO, wORLD",
      discussion: "Without the `&`, the loop variable is a copy and the string never changes. This is the value-versus-reference distinction of Chapter 6 in its smallest form."
    }
  ],
  problems: [
    {
      title: "Area of a triangle by Heron's formula",
      level: 2,
      prompt: "For sides 3, 4, and 5, compute the area with Heron's formula: s = (a + b + c) / 2, area = sqrt(s(s-a)(s-b)(s-c)). Print two decimals.",
      hint: "Use doubles for s, or divide by 2.0; integer division by 2 would lose the half.",
      solution: "#include <iostream>\n#include <cmath>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double a = 3, b = 4, c = 5;\n    double s = (a + b + c) / 2;\n    double area = sqrt(s * (s - a) * (s - b) * (s - c));\n    cout << fixed << setprecision(2) << \"Area: \" << area << endl;\n    return 0;\n}",
      output: "Area: 6.00",
      explain: "The factors are doubles, so the multiplication and the square root stay in floating point. With `int` sides, `(a + b + c) / 2` would be 6 and the area would be wrong."
    },
    {
      title: "Hypotenuse from input",
      level: 1,
      prompt: "Read the two shorter sides of a right triangle and print the hypotenuse with two decimals. Test with 3 and 4.",
      hint: "`sqrt(a * a + b * b)`, with doubles.",
      solution: "#include <iostream>\n#include <cmath>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double a, b;\n    cout << \"Enter the two sides:\" << endl;\n    cin >> a >> b;\n    cout << fixed << setprecision(2) << \"Hypotenuse: \" << sqrt(a * a + b * b) << endl;\n    return 0;\n}",
      stdin: "3 4",
      output: "Enter the two sides:\nHypotenuse: 5.00",
      explain: "The sum is computed as a double, so `sqrt` receives a double and returns one; printing with `setprecision(2)` keeps the display tidy."
    },
    {
      title: "The character after and before",
      level: 1,
      prompt: "For the character `'A'`, print the character itself, its code, the character one code after it, and the character one code before it.",
      hint: "Cast the char to int to show the code, and cast the arithmetic result back to char.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    char c = 'A';\n    cout << c << endl;\n    cout << static_cast<int>(c) << endl;\n    cout << static_cast<char>(c + 1) << endl;\n    cout << static_cast<char>(c - 1) << endl;\n    return 0;\n}",
      output: "A\n65\nB\n@",
      explain: "The character with code 64 is `@`. That is why character arithmetic must be used with a reason, not by accident."
    },
    {
      title: "Count the vowels",
      level: 2,
      prompt: "Count the vowels in the string `Programming in C++`, upper and lower case, and print the count.",
      hint: "Build a string of vowels and test each character with `vowels.find(c) != string::npos`.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string text = \"Programming in C++\";\n    string vowels = \"aeiouAEIOU\";\n    int count = 0;\n    for (char c : text) {\n        if (vowels.find(c) != string::npos) {\n            count++;\n        }\n    }\n    cout << \"vowels: \" << count << endl;\n    return 0;\n}",
      output: "vowels: 4",
      explain: "The vowels are o, a, i, and i. `find` returns `npos` for a consonant or a space, and the test compares against it rather than using the result as an index."
    },
    {
      title: "Capitalise each word",
      level: 3,
      prompt: "Turn `hello brave world` into `Hello Brave World`. A letter is the start of a word when it is the first character or follows a space.",
      hint: "Track whether the previous character was a space, then call `toupper` on the current character.",
      solution: "#include <iostream>\n#include <string>\n#include <cctype>\nusing namespace std;\n\nint main() {\n    string text = \"hello brave world\";\n    for (int i = 0; i < static_cast<int>(text.length()); i++) {\n        if (i == 0 || text[i - 1] == ' ') {\n            text[i] = static_cast<char>(toupper(text[i]));\n        }\n    }\n    cout << text << endl;\n    return 0;\n}",
      output: "Hello Brave World",
      explain: "Indexing with an `int` needs the cast because `length()` returns `size_t`, an unsigned type. Comparing `i - 1` with a negative `i` would wrap around if `i` were unsigned."
    },
    {
      title: "Sum the numbers on a line",
      level: 3,
      prompt: "Read a line that holds numbers separated by spaces, then print their sum. Test with `3 4 5`.",
      hint: "Put the line in an `istringstream` and read numbers from it until the stream fails.",
      solution: "#include <iostream>\n#include <sstream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line;\n    cout << \"Enter numbers separated by spaces:\" << endl;\n    getline(cin, line);\n    istringstream input(line);\n    int number, total = 0, count = 0;\n    while (input >> number) {\n        total += number;\n        count++;\n    }\n    cout << \"count: \" << count << endl;\n    cout << \"sum: \" << total << endl;\n    return 0;\n}",
      stdin: "3 4 5",
      output: "Enter numbers separated by spaces:\ncount: 3\nsum: 12",
      explain: "`while (input >> number)` uses the stream itself as a condition: the loop stops when the extraction fails, which is the cleanest way to read an unknown count of numbers."
    }
  ],
  quiz: [
    {
      q: "Which header declares `sqrt` and `pow`?",
      options: ["<iostream>", "<cmath>", "<math.h> only", "<string>"],
      answer: 1,
      explain: "`<cmath>` is the C++ header. `<math.h>` still works in C++ but puts the names in the global namespace only."
    },
    {
      q: "What does `rand() % 6` produce?",
      options: ["1 to 6", "0 to 6", "0 to 5", "1 to 5"],
      answer: 2,
      explain: "The remainder of a non-negative number divided by 6 is 0 to 5. Add 1 for a die roll."
    },
    {
      q: "What is `static_cast<int>('A')`?",
      options: ["1", "65", "97", "0"],
      answer: 1,
      explain: "In ASCII, uppercase A has code 65. Lowercase a is 97."
    },
    {
      q: "For `string s = \"Programming\";`, what is `s.substr(0, 4)`?",
      options: ["\"Prog\"", "\"Progr\"", "\"rogr\"", "\"Program\""],
      answer: 0,
      explain: "The second argument is a count, not an end index: four characters starting at 0."
    },
    {
      q: "`s.find(\"xyz\")` finds nothing. What does it return?",
      options: ["0", "-1", "string::npos", "It throws an exception"],
      answer: 2,
      explain: "`string::npos` is the not-found value. Test with `== string::npos` before using the index."
    },
    {
      q: "With `cout << fixed << setprecision(2)`, how does 37.5 print?",
      options: ["37.5", "37.50", "38", "37"],
      answer: 1,
      explain: "`fixed` makes the precision mean digits after the decimal point, so 37.5 becomes 37.50."
    }
  ]
});
