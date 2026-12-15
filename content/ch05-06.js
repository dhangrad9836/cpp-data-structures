/* Chapters 5-6 — Loops; Functions. C++ edition. */

window.CURRICULUM.add({
  id: 5,
  part: 1,
  title: "Loops",
  subtitle: "Repetition with a reason: while, do-while, for, nesting, and the boundaries that break programs.",
  objectives: [
    "Write while and for loops with a clear initialise, test, update structure.",
    "Avoid off-by-one errors by reasoning about the first and the last pass.",
    "Build sentinel-controlled loops that stop on a special input value.",
    "Validate input with a loop that clears the failed stream.",
    "Use nested loops for rows and columns, and break or continue to change the flow."
  ],
  sections: [
    {
      id: "5.1",
      title: "The while Loop",
      body: [
        "A program that prints one line is a sentence. A program that prints a million lines is a loop. **Iteration** is the power to repeat a step without writing it again.",
        "`while` repeats a block as long as a condition stays true. The condition is tested before the body, so a false condition at the start means the body never runs. The body is a block: braces, one level in.",
        "Every useful `while` loop has three parts: a value that is set before the loop, a test at the top, and a change inside the body that moves the value toward making the test false. If the change is missing, the condition stays true forever. That is an **infinite loop**, the most common loop bug.",
        "Read the loop below aloud as a sentence: while `n` is greater than zero, print `n`, then subtract one from `n`. If you cannot say the test, the body, and the change, the loop is not ready."
      ],
      code: [
        {
          title: "Listing 5.1 — a countdown",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 3;\n    while (n > 0) {\n        cout << n << endl;\n        n--;\n    }\n    cout << \"Liftoff!\" << endl;\n    return 0;\n}",
          output: "3\n2\n1\nLiftoff!"
        }
      ],
      callout: {
        type: "warning",
        title: "The infinite loop",
        text: "If the body never changes a value the test reads, the loop never ends. Press Ctrl+C in a terminal to stop it. On a website the code box simply keeps running, which is why every loop in this book has an obvious update step."
      },
      walkthrough: {
        title: "Tracing a while loop",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 1;\n    int total = 0;\n    while (n <= 3) {\n        total += n;\n        n++;\n    }\n    cout << total << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { n: "1", total: "0" }, note: "The counter starts at 1. `total` is declared on the next line." },
          { line: 6, vars: { n: "1", total: "0" }, note: "The accumulator starts at 0." },
          { line: 7, vars: { n: "1", total: "0" }, note: "Test: 1 <= 3 is true." },
          { line: 8, vars: { n: "1", total: "1" }, note: "total = 0 + 1." },
          { line: 9, vars: { n: "2", total: "1" }, note: "The counter moves to 2, so the loop can end one day." },
          { line: 7, vars: { n: "2", total: "1" }, note: "Test again: 2 <= 3 is true." },
          { line: 8, vars: { n: "2", total: "3" }, note: "total = 1 + 2." },
          { line: 9, vars: { n: "3", total: "3" }, note: "The counter moves to 3." },
          { line: 7, vars: { n: "3", total: "3" }, note: "Test again: 3 <= 3 is true." },
          { line: 8, vars: { n: "3", total: "6" }, note: "total = 3 + 3." },
          { line: 9, vars: { n: "4", total: "6" }, note: "The counter moves to 4." },
          { line: 7, vars: { n: "4", total: "6" }, note: "Test: 4 <= 3 is false. The loop ends and control goes to line 11." },
          { line: 11, vars: { n: "4", total: "6" }, note: "The program prints 6: the sum of 1, 2 and 3." }
        ]
      },
      keypoints: [
        "A while loop tests before it runs, so it can run zero times.",
        "Set the value, test it, change it. Missing any part is a bug.",
        "The braces are optional for one statement, but write them anyway."
      ]
    },
    {
      id: "5.2",
      title: "The for Loop",
      body: [
        "When the number of passes is known in advance, a `for` loop packs the three parts into one line: `for (int i = 1; i <= n; i++)`. The first part runs once, before anything else. The test runs before each pass. The update runs after each pass.",
        "The loop variable belongs to the loop. Declaring it inside the parentheses keeps it out of the rest of `main`, which prevents accidents such as reusing `i` later with a different meaning.",
        "Three shapes cover most of your needs. Count from 0 to n-1: `for (int i = 0; i < n; i++)`. Count from 1 to n: `for (int i = 1; i <= n; i++)`. Count down or in steps: `for (int i = 10; i >= 6; i -= 2)`.",
        "Inside the body, use the loop variable. It is the only thing that changes between passes, so the body must produce different work each time. A body that ignores `i` runs the same statement n times, which is rarely what you want."
      ],
      code: [
        {
          title: "Listing 5.2 — sum, then a descending count",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    int sum = 0;\n    for (int i = 1; i <= n; i++) {\n        sum += i;\n    }\n    cout << \"Sum 1..\" << n << \" = \" << sum << endl;\n\n    for (int i = 10; i >= 6; i -= 2) {\n        cout << i << \" \";\n    }\n    cout << endl;\n    return 0;\n}",
          output: "Sum 1..5 = 15\n10 8 6"
        }
      ],
      callout: {
        type: "note",
        title: "The three parts are optional, but never omit the test",
        text: "`for (;;)` is an endless loop. Leaving out the test is the same as writing `true`, so the loop depends on `break` or `return` to stop."
      },
      keypoints: [
        "for (start; test; update) runs the update after every pass.",
        "The loop variable is visible only inside the loop.",
        "Declare the counter in the parentheses unless you need it after the loop."
      ]
    },
    {
      id: "5.3",
      title: "Off-by-One Errors and Boundaries",
      body: [
        "The **off-by-one error** is the classic loop bug: the loop runs one time too many or one time too few. It comes from choosing `<` where `<=` is needed, or from starting at 0 when the problem counts from 1.",
        "Do not guess. Count on your fingers. For a loop that should print 1, 2, 3, 4, ask what happens on the first pass and on the last pass. With `i < 4` and `i` starting at 0, the passes are 0, 1, 2, 3: four passes, values one below the count. With `i <= 4`, they are 1 to 4.",
        "The same idea has a name in counting problems: the **fence-post error**. Five posts in a row make four gaps. When a loop is wrong by one, ask which quantity the problem counts: the posts or the gaps.",
        "Test the edges as well as the middle: n = 0, n = 1, and the largest value you expect. A loop that works for 10 and fails for 0 is not finished."
      ],
      code: [
        {
          title: "Listing 5.3 — the same n, two tests",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 4;\n    int strict = 0;\n    int loose = 0;\n    for (int i = 0; i < n; i++) strict++;\n    for (int i = 0; i <= n; i++) loose++;\n    cout << \"i < n  runs \" << strict << \" times\" << endl;\n    cout << \"i <= n runs \" << loose << \" times\" << endl;\n    return 0;\n}",
          output: "i < n  runs 4 times\ni <= n runs 5 times"
        }
      ],
      keypoints: [
        "`i < n` gives n passes when i starts at 0.",
        "`i <= n` gives n+1 passes when i starts at 0.",
        "Check n = 0 and n = 1 before you trust a loop."
      ]
    },
    {
      id: "5.4",
      title: "Nested Loops and Patterns",
      body: [
        "A **nested loop** is a loop inside another loop. The outer loop usually walks rows, and the inner loop walks the columns of one row. For every single pass of the outer loop, the inner loop runs from start to finish.",
        "That multiplication is the thing to remember: with an outer loop of 4 passes and an inner loop of 5, the body of the inner loop runs 20 times. Two nested loops over n values cost about n squared steps, which matters in Chapter 18.",
        "The most common nested-loop bug is a variable that is not reset at the top of the outer loop. If you build a line with a string, set it back to empty before the inner loop starts, or the lines grow longer and longer.",
        "Nested loops draw patterns. A triangle of stars needs the inner loop to stop at the current row number. A square needs the inner loop to ignore the row. A checkerboard tests whether row + column is even."
      ],
      code: [
        {
          title: "Listing 5.4 — a triangle of stars",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int rows = 4;\n    for (int r = 1; r <= rows; r++) {\n        for (int c = 1; c <= r; c++) {\n            cout << \"*\";\n        }\n        cout << endl;\n    }\n    return 0;\n}",
          output: "*\n**\n***\n****"
        },
        {
          title: "Listing 5.5 — a multiplication table",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    for (int r = 1; r <= 3; r++) {\n        for (int c = 1; c <= 3; c++) {\n            cout << r * c;\n            if (c < 3) cout << \" \";\n        }\n        cout << endl;\n    }\n    return 0;\n}",
          output: "1 2 3\n2 4 6\n3 6 9"
        }
      ],
      walkthrough: {
        title: "How the inner loop multiplies the work",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int total = 0;\n    for (int i = 1; i <= 2; i++) {\n        for (int j = 1; j <= 2; j++) {\n            total += i * j;\n        }\n    }\n    cout << total << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { total: "0" }, note: "The accumulator starts at 0." },
          { line: 6, vars: { total: "0", i: "1" }, note: "Outer pass 1: i is 1." },
          { line: 7, vars: { total: "0", i: "1", j: "1" }, note: "Inner loop starts again: j is 1." },
          { line: 8, vars: { total: "1", i: "1", j: "1" }, note: "total = 0 + 1 * 1." },
          { line: 7, vars: { total: "1", i: "1", j: "2" }, note: "Inner loop repeats: j is 2." },
          { line: 8, vars: { total: "3", i: "1", j: "2" }, note: "total = 1 + 1 * 2." },
          { line: 9, vars: { total: "3", i: "1", j: "2" }, note: "The inner test fails, so the inner loop ends." },
          { line: 6, vars: { total: "3", i: "2" }, note: "Outer pass 2: i is 2, and the inner loop starts from j = 1 again." },
          { line: 8, vars: { total: "5", i: "2", j: "1" }, note: "total = 3 + 2 * 1." },
          { line: 8, vars: { total: "9", i: "2", j: "2" }, note: "total = 5 + 2 * 2. Both loops now end." },
          { line: 11, vars: { total: "9" }, note: "The program prints 9." }
        ]
      },
      keypoints: [
        "The inner loop finishes fully for each pass of the outer loop.",
        "Reset per-row values at the top of the outer loop.",
        "Two nested loops over n values cost about n squared steps."
      ]
    },
    {
      id: "5.5",
      title: "break, continue, and Input Validation",
      body: [
        "`break` leaves the innermost loop at once. `continue` skips the rest of the current pass and goes to the next test. Both are tools for making a loop stop early when more work is pointless.",
        "A prime test is the standard use of `break`: divide by 2, 3, 4, and so on. The moment a divisor is found, the number is composite and nothing else needs testing. This turns a long search into a short one.",
        "**Input validation** is the other standard use. Readers type what they type. A loop that checks the conversion and asks again protects the rest of the program:",
        "The test `!(cin >> age)` is true when the read failed, for example because the reader typed letters. `cin.clear()` removes the failure state, and `cin.ignore(1000, '\\n')` throws away the bad characters, so the next read can succeed. Without those two lines the loop would spin forever on the same bad input.",
        "Use `break` sparingly. A loop with three breaks and no obvious test is harder to read than a loop with one clear condition."
      ],
      code: [
        {
          title: "Listing 5.6 — is 49 prime?",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 49;\n    bool prime = n > 1;\n    for (int d = 2; d * d <= n; d++) {\n        if (n % d == 0) {\n            prime = false;\n            break;\n        }\n    }\n    cout << n << (prime ? \" is prime\" : \" is not prime\") << endl;\n    return 0;\n}",
          output: "49 is not prime"
        },
        {
          title: "Listing 5.7 — keep asking until the input is valid",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int age;\n    cout << \"Enter your age:\" << endl;\n    while (!(cin >> age) || age < 0) {\n        cin.clear();\n        cin.ignore(1000, '\\n');\n        cout << \"Please enter a whole number of 0 or more:\" << endl;\n    }\n    cout << \"Age accepted: \" << age << endl;\n    return 0;\n}",
          stdin: "abc\n25",
          output: "Enter your age:\nPlease enter a whole number of 0 or more:\nAge accepted: 25"
        }
      ],
      callout: {
        type: "warning",
        title: "break leaves only one loop",
        text: "Inside two nested loops, `break` exits the inner loop only. The outer loop keeps going. To leave both, use a flag, or move the search into a function and `return`."
      },
      keypoints: [
        "break leaves the innermost loop immediately.",
        "continue skips to the next pass.",
        "Validation needs `cin.clear()` and `cin.ignore()` together."
      ]
    },
    {
      id: "5.6",
      title: "Choosing the Loop: do-while and Sentinels",
      body: [
        "`do { ... } while (condition);` tests at the bottom, so the body always runs at least once. Use it when the first pass must happen: show a menu, read a choice, act on it, and repeat until the reader chooses to stop.",
        "A **sentinel** is a value that means stop. Averaging scores cannot know in advance how many scores will arrive, so the program reads until it sees -1. The sentinel must be a value the data can never take: -1 works for scores, but not for temperatures.",
        "The sentinel pattern needs one read before the loop, called the **priming read**, and one read at the end of the body. Copy the read, do not retype it, so the two reads cannot drift apart.",
        "A guessing game combines a counted loop with an early exit. The loop runs while tries remain and the guess is wrong, so a correct guess stops the loop before the tries run out."
      ],
      code: [
        {
          title: "Listing 5.8 — average with a sentinel",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int total = 0, count = 0, value;\n    cout << \"Enter scores, -1 to stop:\" << endl;\n    cin >> value;\n    while (value != -1) {\n        total += value;\n        count++;\n        cin >> value;\n    }\n    if (count > 0) {\n        cout << \"Average: \" << static_cast<double>(total) / count << endl;\n    } else {\n        cout << \"No scores\" << endl;\n    }\n    return 0;\n}",
          stdin: "80 95 70 -1",
          output: "Enter scores, -1 to stop:\nAverage: 81.6667"
        },
        {
          title: "Listing 5.9 — do-while runs the menu once",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int choice;\n    do {\n        cout << \"1) square  2) cube  0) quit\" << endl;\n        cin >> choice;\n        if (choice == 1) cout << \"square of 5 is \" << 5 * 5 << endl;\n        if (choice == 2) cout << \"cube of 5 is \" << 5 * 5 * 5 << endl;\n    } while (choice != 0);\n    cout << \"Bye\" << endl;\n    return 0;\n}",
          stdin: "1\n2\n0",
          output: "1) square  2) cube  0) quit\nsquare of 5 is 25\n1) square  2) cube  0) quit\ncube of 5 is 125\n1) square  2) cube  0) quit\nBye"
        }
      ],
      walkthrough: {
        title: "A guessing loop with two reasons to stop",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int secret = 42;\n    int guess = 0;\n    int tries = 0;\n    while (tries < 3 && guess != secret) {\n        tries++;\n        cin >> guess;\n        cout << \"Try \" << tries << \": \" << guess << endl;\n    }\n    if (guess == secret) cout << \"Correct\" << endl;\n    else cout << \"Out of tries\" << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { secret: "42" }, note: "The secret number is fixed." },
          { line: 6, vars: { secret: "42", guess: "0" }, note: "`guess` must start with a value so the test can run." },
          { line: 7, vars: { secret: "42", guess: "0", tries: "0" }, note: "No tries used yet." },
          { line: 8, vars: { secret: "42", guess: "0", tries: "0" }, note: "Test: 0 < 3 is true and 0 != 42 is true, so the body runs." },
          { line: 9, vars: { secret: "42", guess: "0", tries: "1" }, note: "One try is used." },
          { line: 10, vars: { secret: "42", guess: "50", tries: "1" }, note: "The reader guesses 50." },
          { line: 8, vars: { secret: "42", guess: "50", tries: "1" }, note: "Test again: 1 < 3 and 50 != 42, so the loop repeats." },
          { line: 10, vars: { secret: "42", guess: "42", tries: "2" }, note: "The reader guesses 42." },
          { line: 8, vars: { secret: "42", guess: "42", tries: "2" }, note: "Test: 2 < 3 is true, but 42 != 42 is false. The loop ends because the guess was right, not because the tries ran out." },
          { line: 13, vars: { secret: "42", guess: "42", tries: "2" }, note: "The test at line 13 chooses which message to print." }
        ]
      },
      keypoints: [
        "do-while always runs once; while may run zero times.",
        "A sentinel needs a priming read and a repeated read.",
        "Guard the average: count may be zero."
      ]
    }
  ],
  examples: [
    {
      title: "Counting and summing the digits of a number",
      statement: "Read a positive integer and print how many digits it has and the sum of its digits. Use a while loop and arithmetic only.",
      approach: [
        "The last digit is `n % 10`. Remove it with `n /= 10`.",
        "Count and add while `n > 0`.",
        "Test with a one-digit number and with 0."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cout << \"Enter a positive integer:\" << endl;\n    cin >> n;\n\n    int count = 0;\n    int digitSum = 0;\n    while (n > 0) {\n        int digit = n % 10;\n        digitSum += digit;\n        count++;\n        n /= 10;\n    }\n    cout << \"Digits: \" << count << endl;\n    cout << \"Digit sum: \" << digitSum << endl;\n    return 0;\n}",
      stdin: "4729",
      output: "Enter a positive integer:\nDigits: 4\nDigit sum: 22",
      discussion: "The loop destroys `n` as it goes. That is fine here because the value is not needed afterwards. If it were, copy it first: `int remaining = n;`."
    },
    {
      title: "A guessing game with three tries",
      statement: "The secret number is 42. Give the reader at most three guesses and say whether each guess is too low or too high.",
      approach: [
        "Loop for at most three tries with a for loop.",
        "Read the guess and compare it with the secret.",
        "Leave the loop as soon as the guess is right."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int secret = 42;\n    int guess = 0;\n    for (int tries = 1; tries <= 3; tries++) {\n        cout << \"Guess \" << tries << endl;\n        cin >> guess;\n        if (guess == secret) {\n            cout << \"Correct in \" << tries << \" tries\" << endl;\n            break;\n        }\n        if (guess < secret) cout << \"Too low\" << endl;\n        else cout << \"Too high\" << endl;\n    }\n    if (guess != secret) cout << \"Out of tries. The number was \" << secret << endl;\n    return 0;\n}",
      stdin: "50 30 42",
      output: "Guess 1\nToo high\nGuess 2\nToo low\nGuess 3\nCorrect in 3 tries",
      discussion: "The loop has two reasons to stop: the tries run out, or the guess is right. A for loop with a break handles the first, and the test after the loop decides whether the second happened."
    },
    {
      title: "Saving until a target is reached",
      statement: "A deposit of 1000 dollars earns 5 percent each year. How many whole years until the balance is at least 2000 dollars?",
      approach: [
        "The number of years is unknown, so a while loop fits.",
        "Add the interest at the end of each year and count the year.",
        "Print the result with two decimals."
      ],
      code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double balance = 1000.0;\n    double rate = 0.05;\n    double target = 2000.0;\n    int years = 0;\n\n    while (balance < target) {\n        balance = balance * (1 + rate);\n        years++;\n    }\n\n    cout << fixed << setprecision(2);\n    cout << \"Years: \" << years << endl;\n    cout << \"Balance: \" << balance << endl;\n    return 0;\n}",
      output: "Years: 15\nBalance: 2078.93",
      discussion: "The loop stops as soon as the balance reaches the target, so the balance overshoots slightly. A for loop would need the answer before it starts, which is exactly what the question asks for."
    }
  ],
  problems: [
    {
      title: "Count down and go",
      level: 1,
      prompt: "Print the numbers 5 down to 1, each on its own line, then print `Go!`. Use a while loop with a decreasing counter.",
      hint: "Test `n >= 1` and subtract 1 in the body.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    while (n >= 1) {\n        cout << n << endl;\n        n--;\n    }\n    cout << \"Go!\" << endl;\n    return 0;\n}",
      output: "5\n4\n3\n2\n1\nGo!",
      explain: "Use `>= 1` to include 1. With `> 1` the last line would be 2: an off-by-one error that prints four numbers instead of five."
    },
    {
      title: "Running total with a sentinel",
      level: 2,
      prompt: "Read integers until the reader enters 0. Print the count, the total, and the average with two decimals. Do not include the 0.",
      hint: "Read before the loop, and read again at the end of the body. Guard the average with `if (count > 0)`.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int total = 0, count = 0, value;\n    cout << \"Enter values, 0 to stop:\" << endl;\n    cin >> value;\n    while (value != 0) {\n        total += value;\n        count++;\n        cin >> value;\n    }\n    cout << \"Count: \" << count << endl;\n    cout << \"Total: \" << total << endl;\n    if (count > 0) {\n        cout << fixed << setprecision(2);\n        cout << \"Average: \" << static_cast<double>(total) / count << endl;\n    }\n    return 0;\n}",
      stdin: "4 6 10 0",
      output: "Enter values, 0 to stop:\nCount: 3\nTotal: 20\nAverage: 6.67",
      explain: "Two reads, one before the loop and one inside it. The sentinel is tested, never added. Without the `static_cast<double>` the average would use integer division."
    },
    {
      title: "Draw a checkerboard",
      level: 2,
      prompt: "Use two nested loops to print a 6 by 6 board. A square is `#` when the row and column indexes add to an even number, and `.` otherwise.",
      hint: "Build the row inside the inner loop, then print it after the inner loop ends.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int size = 6;\n    for (int row = 0; row < size; row++) {\n        for (int col = 0; col < size; col++) {\n            if ((row + col) % 2 == 0) cout << '#';\n            else cout << '.';\n        }\n        cout << endl;\n    }\n    return 0;\n}",
      output: "#.#.#.\n.#.#.#\n#.#.#.\n.#.#.#\n#.#.#.\n.#.#.#",
      explain: "The outer loop controls rows, the inner loop controls columns. Printing at the end of each row gives one line per row."
    },
    {
      title: "All the primes below 50",
      level: 3,
      prompt: "Print every prime number below 50 on one line, separated by spaces, then print how many there are. Use a nested loop and `break` when you find a divisor.",
      hint: "2 is prime. Test divisors from 2 up to the square root of n; a factor above the square root always has a partner below it.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int count = 0;\n    for (int n = 2; n < 50; n++) {\n        bool prime = true;\n        for (int d = 2; d * d <= n; d++) {\n            if (n % d == 0) {\n                prime = false;\n                break;\n            }\n        }\n        if (prime) {\n            if (count > 0) cout << \" \";\n            cout << n;\n            count++;\n        }\n    }\n    cout << endl;\n    cout << \"Count: \" << count << endl;\n    return 0;\n}",
      output: "2 3 5 7 11 13 17 19 23 29 31 37 41 43 47\nCount: 15",
      explain: "A number with no divisor up to its square root is prime. The inner `break` stops as soon as one divisor is found, so most composite numbers cost very little."
    },
    {
      title: "Reverse an integer",
      level: 2,
      prompt: "Read a positive integer and print its digits in reverse order as a number. For example 12034 becomes 43021. Use `/` and `%` in a loop.",
      hint: "Build the answer one digit at a time: `result = result * 10 + n % 10`, then `n /= 10`.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cout << \"Enter a positive integer:\" << endl;\n    cin >> n;\n    int result = 0;\n    while (n > 0) {\n        result = result * 10 + n % 10;\n        n /= 10;\n    }\n    cout << result << endl;\n    return 0;\n}",
      stdin: "12034",
      output: "Enter a positive integer:\n43021",
      explain: "Multiplying the result by 10 makes room for the next digit. The trailing zero of 12034 disappears because it becomes the leading zero of 04321."
    },
    {
      title: "Count the passes",
      level: 2,
      prompt: "Predict how many times each loop body runs, then check with a program that counts the passes.\n\n- `for (int i = 1; i < 10; i += 2)`\n- `for (int i = 10; i > 0; i /= 2)`",
      hint: "Write the values the counter takes on paper before you write the program.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int oddCount = 0;\n    for (int i = 1; i < 10; i += 2) oddCount++;\n\n    int halvingCount = 0;\n    for (int i = 10; i > 0; i /= 2) halvingCount++;\n\n    cout << \"odds: \" << oddCount << endl;\n    cout << \"halvings: \" << halvingCount << endl;\n    return 0;\n}",
      output: "odds: 5\nhalvings: 4",
      explain: "The odd loop visits 1, 3, 5, 7, 9. The halving loop visits 10, 5, 2, 1, then 0 ends it. Integer division by 2 is what makes the halving loop terminate."
    }
  ],
  quiz: [
    {
      q: "How many times does the body of `while (n > 0)` run when n is 0 when the loop starts?",
      options: ["0", "1", "9", "Forever"],
      answer: 0,
      explain: "while tests before the body, so a false test means zero passes."
    },
    {
      q: "Which loop always runs its body at least once?",
      options: ["while", "for", "do-while", "None of them"],
      answer: 2,
      explain: "do-while tests at the bottom, after the first pass."
    },
    {
      q: "`for (int i = 0; i < 4; i++)` runs its body how many times?",
      options: ["3", "4", "5", "Forever"],
      answer: 1,
      explain: "i takes the values 0, 1, 2 and 3: four passes."
    },
    {
      q: "`total` and `count` are ints. What does `cout << total / count` print when total is 7 and count is 2?",
      options: ["3.5", "3", "4", "3.0"],
      answer: 1,
      explain: "Both operands are int, so the division is integer division and the fraction is dropped."
    },
    {
      q: "Inside two nested loops, what does `break` do in the inner loop?",
      options: ["Leaves both loops", "Leaves the inner loop only", "Skips one pass of the outer loop", "Ends the program"],
      answer: 1,
      explain: "break belongs to the innermost loop that contains it."
    },
    {
      q: "After `cin >> age` fails because the reader typed `abc`, what must happen before the next read can work?",
      options: ["Nothing", "Only `cin.clear()`", "`cin.clear()` and then `cin.ignore()`", "Only `cin.ignore()`"],
      answer: 2,
      explain: "clear() removes the failure state, and ignore() throws away the bad characters. Without both, the next read fails on the same input."
    }
  ]
});

window.CURRICULUM.add({
  id: 6,
  part: 1,
  title: "Functions",
  subtitle: "Name a block of work, give it inputs, and get a result back.",
  objectives: [
    "Define, prototype, and call functions with parameters and return values.",
    "Choose between passing by value and passing by reference.",
    "Use default arguments, overloading, and local scope correctly.",
    "Pass arrays to functions with their size, and design a program from functions."
  ],
  sections: [
    {
      id: "6.1",
      title: "Defining and Calling Functions",
      body: [
        "A **function** is a named block of code with inputs and one output. You write it once, call it many times, and give each call different arguments. This is how a program stays short as it grows.",
        "The definition has four parts: the return type, the name, the parameter list, and the body. `double area(double radius)` says: this function is called `area`, it takes one `double`, and it gives back a `double`.",
        "The call `area(2.0)` copies 2.0 into the parameter `radius`, runs the body, and produces the value of the `return` statement. The caller decides what to do with that value: print it, store it, or pass it to another function.",
        "A function must be known before it is called. Either define it above `main`, or write a **prototype** above `main` and define the body later. Libraries work the same way: `#include <iostream>` brings in prototypes for `cout` and `endl`."
      ],
      code: [
        {
          title: "Listing 6.1 — define above main",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\ndouble area(double radius) {\n    return 3.14159 * radius * radius;\n}\n\nvoid banner(string title) {\n    cout << \"== \" << title << \" ==\" << endl;\n}\n\nint main() {\n    banner(\"circle\");\n    cout << area(2.0) << endl;\n    cout << area(1.0) << endl;\n    return 0;\n}",
          output: "== circle ==\n12.5664\n3.14159"
        }
      ],
      callout: {
        type: "note",
        title: "void means no value",
        text: "A function that only prints has return type `void`. It is called as a statement: `banner(\"circle\");`. You cannot print its result, because it has none."
      },
      keypoints: [
        "The definition names the return type, the parameters, and the body.",
        "A call copies arguments into parameters and runs the body.",
        "Define above `main`, or declare a prototype above it."
      ]
    },
    {
      id: "6.2",
      title: "Return Values, void, and Early Return",
      body: [
        "`return` ends the function at once. Nothing after it runs, not even inside the same branch. That makes it a clean way to leave early once the answer is known.",
        "A function that returns a value can be used anywhere a value of that type is allowed: on the right of an assignment, inside a `cout` chain, or as an argument to another call. `maxOf(maxOf(4, 7), maxOf(2, 5))` calls three times and combines the results.",
        "A function that returns nothing has type `void` and is used as a statement. Printing inside a function is convenient but limits reuse: the caller cannot format the number, compare it, or store it. **Return the value, print at the top level** is the better default.",
        "Every path through a non-void function must return a value. Falling off the end of such a function is undefined behaviour, and `g++ -Wall` warns about it."
      ],
      code: [
        {
          title: "Listing 6.2 — printing versus returning",
          code: "#include <iostream>\nusing namespace std;\n\nvoid showMax(int a, int b) {\n    if (a > b) cout << a << \" is larger\" << endl;\n    else cout << b << \" is larger\" << endl;\n}\n\nint maxOf(int a, int b) {\n    if (a > b) return a;\n    return b;\n}\n\nint main() {\n    showMax(3, 9);\n    cout << \"max is \" << maxOf(3, 9) << endl;\n    cout << maxOf(maxOf(4, 7), maxOf(2, 5)) << endl;\n    return 0;\n}",
          output: "9 is larger\nmax is 9\n7"
        }
      ],
      walkthrough: {
        title: "One call, one return",
        code: "#include <iostream>\nusing namespace std;\n\nint maxOf(int a, int b) {\n    if (a > b) return a;\n    return b;\n}\n\nint main() {\n    int m = maxOf(3, 9);\n    cout << m << endl;\n    return 0;\n}",
        steps: [
          { line: 10, vars: { m: "?" }, note: "main calls maxOf(3, 9). Control jumps into the function; the parameters are created." },
          { line: 5, vars: { a: "3", b: "9", m: "?" }, note: "Inside the function, a is 3 and b is 9." },
          { line: 6, vars: { a: "3", b: "9", m: "?" }, note: "3 > 9 is false, so the first return is skipped." },
          { line: 7, vars: { a: "3", b: "9", m: "?" }, note: "The function returns 9. Its local variables are destroyed and control goes back to the caller." },
          { line: 10, vars: { m: "9" }, note: "The returned value 9 is stored in m." },
          { line: 11, vars: { m: "9" }, note: "main prints 9." }
        ]
      },
      keypoints: [
        "return ends the function immediately.",
        "A non-void function must return a value on every path.",
        "Prefer returning a value over printing inside the function."
      ]
    },
    {
      id: "6.3",
      title: "Parameters by Value and by Reference",
      body: [
        "By default C++ passes **by value**: the parameter is a copy. Changing the copy inside the function changes nothing in the caller. This is safe and predictable, and it is the right choice for small values.",
        "Put an `&` after the type to pass **by reference**: `void swapByReference(int& a, int& b)`. The parameter is another name for the caller's variable, so a change inside the function is visible outside it. A swap is the classic example, because it must change two variables at once.",
        "Pass by reference when the function has more than one result to give back, or when the argument is expensive to copy, such as a long string. For a read-only parameter, write `const string& name`: no copy, and the compiler stops accidental changes.",
        "Do not use references as a shortcut to avoid thinking about data flow. A function with five reference parameters that changes all of them is hard to test. One return value is usually clearer."
      ],
      code: [
        {
          title: "Listing 6.3 — the same swap, two ways",
          code: "#include <iostream>\nusing namespace std;\n\nvoid swapByValue(int a, int b) {\n    int t = a;\n    a = b;\n    b = t;\n}\n\nvoid swapByReference(int& a, int& b) {\n    int t = a;\n    a = b;\n    b = t;\n}\n\nint main() {\n    int x = 1, y = 2;\n    swapByValue(x, y);\n    cout << \"after value: \" << x << \" \" << y << endl;\n    swapByReference(x, y);\n    cout << \"after reference: \" << x << \" \" << y << endl;\n    return 0;\n}",
          output: "after value: 1 2\nafter reference: 2 1"
        }
      ],
      callout: {
        type: "warning",
        title: "Do not return a reference to a local",
        text: "Returning `int&` to a variable declared inside the function leaves the caller with a reference to memory that is gone. Return by value unless the object lives longer than the call."
      },
      keypoints: [
        "By value means a copy; by reference means a new name for the caller's variable.",
        "`const T&` avoids a copy and forbids changes.",
        "Use references for output parameters, not as a habit."
      ]
    },
    {
      id: "6.4",
      title: "Default Arguments, Overloading, and Prototypes",
      body: [
        "A **default argument** lets the caller leave a parameter out. `double power(double base, int exponent = 2)` means `power(3)` is `power(3, 2)`. Defaults must come after all parameters that have no default, and each call fills the leftmost parameters first.",
        "**Overloading** means several functions with the same name and different parameter lists. The compiler picks the version that matches the arguments. `show(4)` calls the int version; `show(2.5)` calls the double version. Return type alone cannot distinguish overloads.",
        "A **prototype** is the function header with a semicolon: `void show(string s);`. It tells the compiler the name, the parameters, and the return type before the body is seen. This lets you order functions for the reader rather than for the compiler, and it lets functions call each other.",
        "Keep overloads obviously related. Two functions named `show` that print unrelated things make the call site misleading."
      ],
      code: [
        {
          title: "Listing 6.4 — defaults, overloads, and a prototype",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\ndouble power(double base, int exponent = 2) {\n    double result = 1;\n    for (int i = 0; i < exponent; i++) result *= base;\n    return result;\n}\n\nvoid show(int n) { cout << \"int \" << n << endl; }\nvoid show(double x) { cout << \"double \" << x << endl; }\nvoid show(string s);\n\nint main() {\n    cout << power(3) << endl;\n    cout << power(2, 5) << endl;\n    show(4);\n    show(2.5);\n    show(\"text\");\n    return 0;\n}\n\nvoid show(string s) { cout << \"string \" << s << endl; }",
          output: "9\n32\nint 4\ndouble 2.5\nstring text"
        }
      ],
      keypoints: [
        "Defaults go last in the parameter list.",
        "Overloads differ by parameter types or counts, not by return type.",
        "A prototype lets a function be used before its definition."
      ]
    },
    {
      id: "6.5",
      title: "Scope, static Locals, and Globals",
      body: [
        "A name declared inside a block is **local** to that block. It is created when the block starts and destroyed when the block ends. A function's parameters are local in the same way.",
        "Two functions can each have a local variable called `total` without interfering. That is a feature: it lets you use short, clear names inside each function.",
        "A `static` local is created once and survives between calls. It is useful for a counter, but it also means the function remembers state, which makes it harder to test. Prefer passing the state in as a parameter when you can.",
        "Global variables are declared outside every function and are visible everywhere. Avoid them. Any function can change them, so a bug can hide in any line of the program. Pass values in and return values out instead."
      ],
      code: [
        {
          title: "Listing 6.5 — a static local keeps its value",
          code: "#include <iostream>\nusing namespace std;\n\nint counter() {\n    static int calls = 0;\n    calls++;\n    return calls;\n}\n\nint main() {\n    int a = counter();\n    int b = counter();\n    int c = counter();\n    cout << a << \" \" << b << \" \" << c << endl;\n\n    int calls = 100;\n    cout << \"local only: \" << calls << endl;\n    return 0;\n}",
          output: "1 2 3\nlocal only: 100"
        }
      ],
      callout: {
        type: "tip",
        title: "Scope is a tool",
        text: "Declare a variable as late as possible and as close to its use as possible. A name that cannot be seen cannot be misused."
      },
      keypoints: [
        "Local variables die at the end of their block.",
        "static locals live for the whole run and keep their value.",
        "Global variables are convenient and dangerous; avoid them."
      ]
    },
    {
      id: "6.6",
      title: "Passing Arrays and Designing with Functions",
      body: [
        "An array does not travel into a function as a copy. What is passed is the address of its first element, so the parameter has no idea how long the array is. Always pass the size as a second parameter, and never trust a size the function did not receive.",
        "Write `const int values[]` when the function only reads. The compiler then refuses any attempt to change the array, which documents the promise and enforces it.",
        "**Top-down design** means starting with the main steps in `main`, then writing a function for each step, then breaking a step into smaller functions until each one is easy. The result reads like the plan, and each part can be tested on its own.",
        "A useful habit: if a comment describes what a block does, that block wants to be a function with that comment as its name."
      ],
      code: [
        {
          title: "Listing 6.6 — array parameters carry their size",
          code: "#include <iostream>\nusing namespace std;\n\ndouble average(const int values[], int size) {\n    if (size == 0) return 0;\n    int total = 0;\n    for (int i = 0; i < size; i++) total += values[i];\n    return static_cast<double>(total) / size;\n}\n\nint largest(const int values[], int size) {\n    int best = values[0];\n    for (int i = 1; i < size; i++) {\n        if (values[i] > best) best = values[i];\n    }\n    return best;\n}\n\nint main() {\n    int scores[5] = {80, 95, 70, 88, 91};\n    cout << \"average \" << average(scores, 5) << endl;\n    cout << \"largest \" << largest(scores, 5) << endl;\n    return 0;\n}",
          output: "average 84.8\nlargest 95"
        },
        {
          title: "Listing 6.7 — a small program built from functions",
          code: "#include <iostream>\nusing namespace std;\n\nbool isPass(double score) {\n    return score >= 60;\n}\n\nint countPassing(const double scores[], int size) {\n    int passed = 0;\n    for (int i = 0; i < size; i++) {\n        if (isPass(scores[i])) passed++;\n    }\n    return passed;\n}\n\nvoid report(const double scores[], int size) {\n    int passed = countPassing(scores, size);\n    cout << \"Students: \" << size << endl;\n    cout << \"Passing: \" << passed << endl;\n    cout << \"Failing: \" << size - passed << endl;\n}\n\nint main() {\n    double scores[4] = {55, 72, 90, 60};\n    report(scores, 4);\n    return 0;\n}",
          output: "Students: 4\nPassing: 3\nFailing: 1"
        }
      ],
      keypoints: [
        "An array parameter needs a size parameter.",
        "`const` array parameters document read-only use.",
        "Build programs from small functions that can be tested alone."
      ]
    }
  ],
  examples: [
    {
      title: "A temperature table",
      statement: "Write a function that converts Fahrenheit to Celsius, then print a small table using it.",
      approach: [
        "`toCelsius` takes a double and returns a double.",
        "The formula is `(f - 32) * 5.0 / 9.0`; the decimal point in 5.0 keeps the division floating.",
        "Loop over three Fahrenheit values and print each result."
      ],
      code: "#include <iostream>\nusing namespace std;\n\ndouble toCelsius(double f) {\n    return (f - 32) * 5.0 / 9.0;\n}\n\nint main() {\n    for (int f = 32; f <= 212; f += 90) {\n        cout << f << \" F = \" << toCelsius(f) << \" C\" << endl;\n    }\n    return 0;\n}",
      output: "32 F = 0 C\n122 F = 50 C\n212 F = 100 C",
      discussion: "The function has no output statements, so the caller decides how to show the value. That is what makes it reusable."
    },
    {
      title: "Greatest common divisor and least common multiple",
      statement: "Write `gcd` with Euclid's algorithm, then write `lcm` in terms of `gcd`.",
      approach: [
        "Euclid: while the second number is not zero, replace the pair with (second, first % second).",
        "The answer is the first number when the loop ends.",
        "`lcm(a, b)` is `a / gcd(a, b) * b`; divide first to keep the numbers small."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint gcd(int a, int b) {\n    while (b != 0) {\n        int t = a % b;\n        a = b;\n        b = t;\n    }\n    return a;\n}\n\nint lcm(int a, int b) {\n    return a / gcd(a, b) * b;\n}\n\nint main() {\n    cout << gcd(24, 36) << \" \" << lcm(4, 6) << endl;\n    return 0;\n}",
      output: "12 12",
      discussion: "One function is built on another. Testing `gcd` alone, then testing `lcm`, locates a bug in one minute instead of ten."
    },
    {
      title: "Counting Collatz steps",
      statement: "For a positive integer n, repeat: if n is even, halve it; if odd, replace it with 3n + 1. Count the steps until n is 1. Report the count for 6, 7, and 27.",
      approach: [
        "Write a function that returns the step count; do not print inside it.",
        "Use a while loop with the two rules.",
        "Call the function from a small loop in `main`."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint collatzSteps(int n) {\n    int steps = 0;\n    while (n != 1) {\n        n = (n % 2 == 0) ? n / 2 : 3 * n + 1;\n        steps++;\n    }\n    return steps;\n}\n\nint main() {\n    int values[3] = {6, 7, 27};\n    for (int i = 0; i < 3; i++) {\n        cout << values[i] << \": \" << collatzSteps(values[i]) << \" steps\" << endl;\n    }\n    return 0;\n}",
      output: "6: 8 steps\n7: 16 steps\n27: 111 steps",
      discussion: "The function does one job and returns a number. `main` decides the format, which is why the same function could feed a table or a chart."
    }
  ],
  problems: [
    {
      title: "Sum of squares",
      level: 1,
      prompt: "Write `int sumSquares(int n)` that returns 1 + 4 + ... + n squared, then print the result for n = 5.",
      hint: "A loop that adds `i * i` on each pass.",
      solution: "#include <iostream>\nusing namespace std;\n\nint sumSquares(int n) {\n    int total = 0;\n    for (int i = 1; i <= n; i++) total += i * i;\n    return total;\n}\n\nint main() {\n    cout << sumSquares(5) << endl;\n    return 0;\n}",
      output: "55",
      explain: "1 + 4 + 9 + 16 + 25 = 55. Returning the total keeps the function testable."
    },
    {
      title: "A prime test as a function",
      level: 2,
      prompt: "Write `bool isPrime(int n)`. Use it to report whether 1, 2, 29, and 49 are prime, one line each, in the form `n prime` or `n not prime`.",
      hint: "1 is not prime. Test divisors from 2 while `d * d <= n`.",
      solution: "#include <iostream>\nusing namespace std;\n\nbool isPrime(int n) {\n    if (n < 2) return false;\n    for (int d = 2; d * d <= n; d++) {\n        if (n % d == 0) return false;\n    }\n    return true;\n}\n\nint main() {\n    int tests[4] = {1, 2, 29, 49};\n    for (int i = 0; i < 4; i++) {\n        cout << tests[i] << (isPrime(tests[i]) ? \" prime\" : \" not prime\") << endl;\n    }\n    return 0;\n}",
      output: "1 not prime\n2 prime\n29 prime\n49 not prime",
      explain: "The function returns as soon as a divisor is found, so most composites are rejected quickly. The caller decides the message."
    },
    {
      title: "Swap two values",
      level: 1,
      prompt: "Write a function `swapValues(int& a, int& b)`. Start with x = 1 and y = 2, print them, swap, and print them again.",
      hint: "Two references and one temporary variable.",
      solution: "#include <iostream>\nusing namespace std;\n\nvoid swapValues(int& a, int& b) {\n    int t = a;\n    a = b;\n    b = t;\n}\n\nint main() {\n    int x = 1, y = 2;\n    cout << \"before: \" << x << \" \" << y << endl;\n    swapValues(x, y);\n    cout << \"after: \" << x << \" \" << y << endl;\n    return 0;\n}",
      output: "before: 1 2\nafter: 2 1",
      explain: "Without the `&` the function would swap two copies and `main` would see no change."
    },
    {
      title: "A default argument",
      level: 2,
      prompt: "Write `int add(int a, int b = 10)` and call it as `add(5)` and `add(5, 1)`. Explain why `int add(int a = 10, int b)` would not compile.",
      hint: "Defaults fill the leftmost parameters first.",
      solution: "#include <iostream>\nusing namespace std;\n\nint add(int a, int b = 10) {\n    return a + b;\n}\n\nint main() {\n    cout << add(5) << endl;\n    cout << add(5, 1) << endl;\n    return 0;\n}",
      output: "15\n6",
      explain: "A default may only appear after all parameters that have no default. Otherwise a call with one argument would leave an earlier parameter without a value."
    },
    {
      title: "Average and maximum of an array",
      level: 2,
      prompt: "Write `double average(const int values[], int size)` and `int largest(const int values[], int size)`. Test them on the array {12, 7, 19, 4}.",
      hint: "Both functions need the size. Start `largest` from `values[0]`.",
      solution: "#include <iostream>\nusing namespace std;\n\ndouble average(const int values[], int size) {\n    int total = 0;\n    for (int i = 0; i < size; i++) total += values[i];\n    return static_cast<double>(total) / size;\n}\n\nint largest(const int values[], int size) {\n    int best = values[0];\n    for (int i = 1; i < size; i++) {\n        if (values[i] > best) best = values[i];\n    }\n    return best;\n}\n\nint main() {\n    int values[4] = {12, 7, 19, 4};\n    cout << \"average \" << average(values, 4) << endl;\n    cout << \"largest \" << largest(values, 4) << endl;\n    return 0;\n}",
      output: "average 10.5\nlargest 19",
      explain: "The cast to double happens before the division, so 42 / 4 becomes 10.5 instead of 10."
    },
    {
      title: "A grade function",
      level: 2,
      prompt: "Write `char grade(int score)` that returns A for 90 or more, B for 80 to 89, C for 70 to 79, D for 60 to 69, and F below 60. Print the grade for 95, 85, 72, and 55 as `score grade`.",
      hint: "Use an if / else if chain and return from each branch.",
      solution: "#include <iostream>\nusing namespace std;\n\nchar grade(int score) {\n    if (score >= 90) return 'A';\n    else if (score >= 80) return 'B';\n    else if (score >= 70) return 'C';\n    else if (score >= 60) return 'D';\n    else return 'F';\n}\n\nint main() {\n    int scores[4] = {95, 85, 72, 55};\n    for (int i = 0; i < 4; i++) {\n        cout << scores[i] << \" \" << grade(scores[i]) << endl;\n    }\n    return 0;\n}",
      output: "95 A\n85 B\n72 C\n55 F",
      explain: "Each branch tests only the lower bound, because the earlier branches have already handled the higher scores."
    }
  ],
  quiz: [
    {
      q: "What does a function declaration without a body end with?",
      options: ["A semicolon", "A closing brace", "A return statement", "A colon"],
      answer: 0,
      explain: "A prototype is the header followed by a semicolon."
    },
    {
      q: "A function declared `void report(int n)` can be used how?",
      options: ["`int x = report(3);`", "As a statement: `report(3);`", "Inside `cout` only", "It cannot be called"],
      answer: 1,
      explain: "void means no value comes back, so a call is a statement."
    },
    {
      q: "What does the `&` in `void f(int& x)` change?",
      options: ["Nothing", "The parameter becomes a reference to the caller's variable", "The function returns a reference", "It copies twice"],
      answer: 1,
      explain: "A reference parameter is another name for the caller's variable, so changes are visible outside."
    },
    {
      q: "Which default argument list is legal?",
      options: ["`int f(int a = 1, int b)`", "`int f(int a, int b = 2)`", "`int f(int a = 1, int b = 2, int c)`", "All of them"],
      answer: 1,
      explain: "Defaults must come after all non-default parameters."
    },
    {
      q: "How long does a `static int calls` inside a function live?",
      options: ["One call", "One block pass", "The whole program run", "Until main ends"],
      answer: 2,
      explain: "A static local is created once and keeps its value between calls."
    },
    {
      q: "Why must an array parameter come with a size parameter?",
      options: ["C++ requires it by syntax", "The array decays to a pointer, so its length is lost", "To make the code longer", "Only for const arrays"],
      answer: 1,
      explain: "What is passed is the address of the first element. The function cannot work out the length."
    }
  ]
});
