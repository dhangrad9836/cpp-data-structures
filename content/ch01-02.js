/* Chapters 1-2 — Introduction to C++; elementary programming. */

window.CURRICULUM.add({
  id: 1,
  part: 1,
  title: "Introduction to Computers, Programming, and C++",
  subtitle: "What a computer actually does, how a C++ program becomes an executable, and the three ways a program can fail.",
  objectives: [
    "Name the main parts of a computer and say what each part does.",
    "Explain how a source file becomes an executable: compiler, linker, and the g++ command.",
    "Write, compile, and run your first C++ program.",
    "Tell syntax errors, runtime errors, and logic errors apart, and read a compiler message."
  ],
  sections: [
    {
      id: "1.1",
      title: "What a Computer Is",
      body: [
        "A computer is a machine that stores data, moves data, and does arithmetic on data. It does nothing unless a program tells it what to do, one small step at a time.",
        "Every computer, from a phone to a data centre, is built from the same five kinds of part. Each part has one job.",
        "| Part | Job | Everyday analogy |\n| --- | --- | --- |\n| **CPU** (central processing unit) | Runs instructions, one after another | The cook |\n| **Memory** (RAM) | Holds programs and data while the power is on | The countertop |\n| **Storage** (SSD, disk) | Holds programs and data after the power is off | The cupboard |\n| **Input devices** | Bring data in (keyboard, mouse, sensor) | The shopping list |\n| **Output devices** | Send results out (screen, speaker, printer) | The plate |",
        "The CPU does arithmetic and comparison. It can add two numbers, compare two numbers, or copy a number from one place to another. It cannot decide what is worth doing. This is the central idea of the whole book: **the programmer supplies the decisions, the computer supplies the speed**.",
        "Memory is measured in bytes. One byte holds eight bits, and one bit holds a 0 or a 1. A laptop with 16 gigabytes of memory has about 16 thousand million bytes. Programs live in storage, then load into memory to run. Storage is larger and slower than memory; a CPU is much faster than both, so it keeps the values it is using right now in **registers**."
      ],
      code: [
        {
          title: "Listing 1.1",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"I can add: \" << 2 + 3 << endl;\n    cout << \"I can compare: \" << (2 < 3) << endl;\n    cout << \"I can print text and numbers.\" << endl;\n    return 0;\n}",
          output: "I can add: 5\nI can compare: 1\nI can print text and numbers."
        }
      ],
      callout: {
        type: "key",
        title: "Speed, not sense",
        text: "A CPU can run billions of simple steps in one second. It still needs your program to say which steps, in which order, and what to do when something is true."
      },
      keypoints: [
        "The CPU executes instructions; memory holds the data those instructions touch.",
        "Storage keeps programs when the power is off; memory is wiped when the power goes off.",
        "A program is a precise list of steps, not a wish."
      ]
    },
    {
      id: "1.2",
      title: "From Source Code to Machine Code",
      body: [
        "A CPU understands only one language: its own **machine code**, a sequence of numbers that stand for operations. Nobody writes long programs in those numbers.",
        "C++ sits three ladders above machine code.",
        "- **Assembly language** gives each machine instruction a short name such as `MOV` or `ADD`. An assembler translates the names into numbers.",
        "- **C** added portable syntax and a compiler that produces good machine code.",
        "- **C++** adds classes, templates, and the standard library on top of C, and still compiles to machine code.",
        "Building a C++ program takes three tools in a row. The **preprocessor** handles `#include` and `#define`. The **compiler** turns each `.cpp` file into an object file. The **linker** joins the object files and the library code into one executable.",
        "| Stage | Input | Output | Command |\n| --- | --- | --- | --- |\n| Preprocess | `hello.cpp` | expanded source | `g++ -E` |\n| Compile | expanded source | `hello.o` | `g++ -c` |\n| Link | `hello.o` + library | `hello` | `g++` |\n| Run | `hello` | screen output | `./hello` |",
        "One command does all three: `g++ -std=c++17 hello.cpp -o hello`. Add `-Wall -Wextra` and the compiler will warn about suspicious code before it becomes a bug."
      ],
      code: [
        {
          title: "Listing 1.2 — hello.cpp",
          code: "// hello.cpp\n// Build: g++ -std=c++17 -Wall hello.cpp -o hello\n// Run:   ./hello\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello, world!\" << endl;\n    return 0;\n}",
          output: "Hello, world!"
        }
      ],
      callout: {
        type: "note",
        title: "Compiled, not interpreted",
        text: "C++ is compiled ahead of time: the whole program is translated before it runs. A mistake in punctuation stops the build. The good side is speed, because the CPU runs machine code directly."
      },
      keypoints: [
        "Source code is text; machine code is what the CPU runs.",
        "The compiler translates, the linker joins, the loader starts the program.",
        "`-std=c++17` selects the language version; `-Wall` turns on warnings."
      ]
    },
    {
      id: "1.3",
      title: "A First C++ Program",
      body: [
        "Every C++ program has one function called `main`. Execution starts there and ends when `main` returns.",
        "`#include <iostream>` brings in the declarations for input and output. `using namespace std;` lets you write `cout` instead of `std::cout`; this book uses it in short examples, and names the namespace explicitly in larger programs.",
        "`cout << value` writes a value to the screen. `endl` writes a newline and flushes the buffer. A **statement** ends with a semicolon. A **block** is a pair of braces, and it can hold any number of statements.",
        "The special sequences `\\n` and `\\t` inside a string literal mean newline and tab. A **comment** starts with `//` and runs to the end of the line; `/* ... */` spans several lines. Comments are for the reader."
      ],
      code: [
        {
          title: "Listing 1.3",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello, world!\" << endl;\n    cout << \"Two\" << \" \" << \"values\" << endl;\n    cout << \"Total: \" << 3 * 7 << endl;\n    cout << \"Line one\\nLine two\" << endl;\n    cout << \"Name\\tAge\" << endl;\n    cout << \"Ada\\t36\" << endl;\n    return 0;\n}",
          output: "Hello, world!\nTwo values\nTotal: 21\nLine one\nLine two\nName\tAge\nAda\t36"
        }
      ],
      callout: {
        type: "warning",
        title: "The semicolon is part of the statement",
        text: "A missing `;` usually makes the compiler complain about the line after the mistake. When a message points at a line that looks correct, check the line above it."
      },
      walkthrough: {
        title: "How one line of output is built",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int a = 4;\n    int b = 5;\n    cout << \"a * b = \" << a * b << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { a: "4" }, note: "`a` is created and set to 4. Nothing is printed." },
          { line: 6, vars: { a: "4", b: "5" }, note: "`b` is created and set to 5." },
          { line: 7, vars: { a: "4", b: "5" }, note: "`a * b` is evaluated first: 20. Then the text, a space, and 20 are written to the screen." }
        ]
      },
      keypoints: [
        "Execution starts at `main` and ends when it returns.",
        "Statements end with `;`, blocks are inside `{ }`.",
        "`cout <<` writes a value; `endl` ends the line."
      ]
    },
    {
      id: "1.4",
      title: "Variables, cout, and cin",
      body: [
        "A variable in C++ has a type fixed at the moment it is declared: `int years = 3;`, `double price = 2.50;`, `string name = \"Ada\";`. The type decides how much memory is reserved and which operations are legal.",
        "`cin >> value` reads one value from the keyboard. It skips leading spaces and stops at the first character that cannot belong to the value. That is why `cin >> a >> b;` can read two numbers from one line.",
        "A `string` needs `#include <string>`. `cin >>` on a string reads one word, not a whole line. To read a line with spaces, use `getline(cin, line)`.",
        "C++ does not print a prompt for you, and it does not echo what the reader types; the terminal does that. Write the prompt yourself and finish it with `endl`, so the value and the next line of output do not run together."
      ],
      code: [
        {
          title: "Listing 1.4",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int years;\n\n    cout << \"What is your name?\" << endl;\n    cin >> name;\n    cout << \"How many years have you programmed?\" << endl;\n    cin >> years;\n\n    cout << \"Hello, \" << name << \"!\" << endl;\n    cout << \"In two years you will have \" << years + 2 << \" years of practice.\" << endl;\n    return 0;\n}",
          stdin: "Ada\n3",
          output: "What is your name?\nHow many years have you programmed?\nHello, Ada!\nIn two years you will have 5 years of practice."
        }
      ],
      callout: {
        type: "warning",
        title: "cin into an int needs digits",
        text: "If the reader types `three`, `cin >> years` fails and sets the stream to a failed state. Later reads return nothing. Chapter 2 shows how to check `cin.fail()` and recover."
      },
      keypoints: [
        "Every variable has a type, fixed when it is declared.",
        "`cin >>` stops at whitespace and does not echo the typed text.",
        "Use `getline` for a whole line, `>>` for one word or number."
      ]
    },
    {
      id: "1.5",
      title: "Three Kinds of Errors",
      body: [
        "Every program you write will fail sometimes. Liang's three categories are still the best map of the territory.",
        "**Syntax errors** break the grammar of the language. The compiler refuses to produce an executable. A missing semicolon, a missing brace, or a misspelled word all cause one. The message names a file, a line, and a column; read the first error first, because later errors are often caused by it.",
        "**Runtime errors** appear only while the program runs, and only on some inputs. Reading a value out of array bounds, deleting the same pointer twice, or dividing by zero are examples. C++ does not check array bounds for you, which is a power and a danger.",
        "**Logic errors** are the hardest. The program compiles, runs, prints something, and the something is wrong. Only careful reading, small tests, and tracing find logic errors.",
        "For example, integer division silently drops the fraction. `7 / 2` is `3`, not `3.5`, and no warning is printed. Catching that is your job."
      ],
      code: [
        {
          title: "Listing 1.5 — a logic error, not a syntax error",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    cout << \"Double is \" << n + 2 << endl;   // adds 2, does not double\n    cout << \"Double is \" << n * 2 << endl;   // correct\n    return 0;\n}",
          output: "Double is 7\nDouble is 10"
        }
      ],
      callout: {
        type: "tip",
        title: "Turn on warnings",
        text: "`g++ -Wall -Wextra` reports unused variables, comparisons between signed and unsigned values, and suspicious assignments. Warnings are cheap; a bug in production is not."
      },
      walkthrough: {
        title: "Integer division hides a bug",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int total = 7;\n    int count = 2;\n    int average = total / count;\n    cout << \"Average: \" << average << endl;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { total: "7" }, note: "total is an int with value 7." },
          { line: 6, vars: { total: "7", count: "2" }, note: "count is an int with value 2." },
          { line: 7, vars: { total: "7", count: "2", average: "3" }, note: "Both operands are int, so the division is integer division: 7 / 2 is 3. The fraction is discarded, without a warning." },
          { line: 8, vars: { total: "7", count: "2", average: "3" }, note: "The program prints Average: 3. It is a logic error: 3.5 was expected." }
        ]
      },
      keypoints: [
        "Syntax error: the compiler stops the build.",
        "Runtime error: the program misbehaves while it runs.",
        "Logic error: the program runs and gives the wrong answer.",
        "Read the first compiler message first."
      ]
    },
    {
      id: "1.6",
      title: "How to Work Like a Programmer",
      body: [
        "Beginners try to write the whole program in one pass and then debug it. That is the slowest way.",
        "1. **State the problem** in one sentence, with the input and the output named.",
        "2. **Write pseudocode**: the steps in plain language, one action per line.",
        "3. **Write a little, build a little.** Make the smallest program that prints something correct, then extend it.",
        "4. **Test the edges**: zero, one, a negative number, a very long line, a value at the limit of the type.",
        "Pseudocode is not code and does not compile. It exists so that you can throw away a bad plan in ten seconds instead of an hour.",
        "Name variables after what they hold. `radius` and `area` are better than `r` and `a`, because the next reader is usually you, six weeks later."
      ],
      code: [
        {
          title: "Pseudocode becomes code",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Pseudocode: read radius; area = 3.14159 * radius * radius; print area\n    double radius = 2.0;\n    double area = 3.14159 * radius * radius;\n    cout << \"Area is \" << area << endl;\n    return 0;\n}",
          output: "Area is 12.5664"
        }
      ],
      keypoints: [
        "Plan in pseudocode, then translate line by line.",
        "Build and run often, not at the end.",
        "Test zero, one, negative, and large values."
      ]
    }
  ],
  examples: [
    {
      title: "A greeting that uses its input",
      statement: "Write a program that asks for a name and a favourite number, then prints a sentence that contains both.",
      approach: [
        "Read the name into a `string`. `cin >>` is enough because a name has no spaces.",
        "Read the number into an `int`, because the program adds 1 to it.",
        "Write the sentence with `<<`. C++ converts the number to text automatically."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int favourite;\n\n    cout << \"Your name:\" << endl;\n    cin >> name;\n    cout << \"Your favourite number:\" << endl;\n    cin >> favourite;\n\n    cout << \"Hello \" << name << \"!\" << endl;\n    cout << \"One more than your favourite number is \" << favourite + 1 << endl;\n    return 0;\n}",
      stdin: "Grace\n7",
      output: "Your name:\nYour favourite number:\nHello Grace!\nOne more than your favourite number is 8",
      discussion: "Note what C++ does not do: it does not echo the typed value. The output above is what the program prints, not what the terminal shows while you type."
    },
    {
      title: "Seconds into hours, minutes, and seconds",
      statement: "Read a number of seconds and print the same duration as hours, minutes, and seconds.",
      approach: [
        "One hour is 3600 seconds, one minute is 60 seconds.",
        "Use integer division to count whole hours, then `%` to remove them.",
        "Repeat with minutes; what is left is the seconds."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int total;\n    cout << \"Enter the number of seconds:\" << endl;\n    cin >> total;\n\n    int hours = total / 3600;\n    int rest = total % 3600;\n    int minutes = rest / 60;\n    int seconds = rest % 60;\n\n    cout << total << \" seconds is \" << hours << \" h \" << minutes << \" m \" << seconds << \" s\" << endl;\n    return 0;\n}",
      stdin: "5000",
      output: "Enter the number of seconds:\n5000 seconds is 1 h 23 m 20 s",
      discussion: "`/` and `%` on two ints give a quotient and a remainder. Together they split a quantity into units, which is the standard tool for any conversion."
    },
    {
      title: "Finding a logic error",
      statement: "This program should double a number, but one line prints the wrong result. Find the mistake.",
      approach: [
        "The program builds and prints output, so this is not a syntax error.",
        "The first line prints 7 instead of 10, so the value is wrong: a logic error.",
        "Read the expression: `n + 2` adds, it does not multiply."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    cout << \"Double is \" << n + 2 << endl;   // wrong: adds 2\n    cout << \"Double is \" << n * 2 << endl;   // right: multiplies by 2\n    return 0;\n}",
      output: "Double is 7\nDouble is 10",
      discussion: "An operator that looks plausible can still be wrong. When a value is wrong, check the operator first, then the order of operations."
    }
  ],
  problems: [
    {
      title: "Print a box",
      level: 1,
      prompt: "Print a rectangle of stars 5 wide and 3 tall, using one `cout` statement per line.",
      hint: "A `string` can hold a repeated character: `string line(5, '*');`.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string line(5, '*');\n    cout << line << endl;\n    cout << line << endl;\n    cout << line << endl;\n    return 0;\n}",
      output: "*****\n*****\n*****",
      explain: "The row is built once, so a change to the width is one edit."
    },
    {
      title: "Fix the syntax error",
      level: 1,
      prompt: "This program does not build. Find the mistake and say what g++ reported.\n\n```cpp\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Area \" << 2 * 3 << endl\n    return 0;\n}\n```",
      hint: "Count the semicolons.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Area \" << 2 * 3 << endl;   // the semicolon was missing\n    return 0;\n}",
      output: "Area 6",
      explain: "g++ reports `expected ';' before 'return'`, on the line after the missing semicolon. Fix one error, then build again."
    },
    {
      title: "Three ways a program fails",
      level: 2,
      prompt: "For each case, name the error type (syntax, runtime, or logic) and say how you would find it.\n\n1. `cout << \"hi\" << endl` with no semicolon\n2. an array read at index 10 when the array has 5 elements\n3. `int average = total / count;` where a fraction was expected",
      hint: "Ask: does the build stop, does the program misbehave while running, or does it finish with a wrong answer?",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    // 1. syntax error: the build stops at the missing semicolon\n    // 2. runtime error, and undefined behaviour: no bounds check exists\n    // 3. logic error: integer division drops the fraction\n    int total = 7, count = 2;\n    double average = total / 2.0;   // one operand is double, so the division is real\n    cout << fixed << setprecision(2) << \"Average: \" << average << endl;\n    return 0;\n}",
      output: "Average: 3.50",
      explain: "The category tells you where to look: at the build, at the failing line, or at the intent of the calculation."
    },
    {
      title: "Miles to kilometres",
      level: 2,
      prompt: "A runner covers 26.2 miles. Write pseudocode and then a program that prints the distance in kilometres with two decimals. One mile is 1.60934 km.",
      hint: "`fixed` and `setprecision(2)` from `<iomanip>` control the decimals. They affect every later number on that stream.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double miles = 26.2;\n    double km = miles * 1.60934;\n    cout << miles << \" miles is \" << fixed << setprecision(2) << km << \" km\" << endl;\n    return 0;\n}",
      output: "26.2 miles is 42.16 km",
      explain: "Apply `fixed` after printing the input, or the input is padded with trailing zeros too. Round only in the output; keep the stored value exact."
    },
    {
      title: "Predict the output before you build",
      level: 2,
      prompt: "Write down the exact output of this program, then build it to check.\n\n```cpp\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"3 + 4 = \" << 3 + 4 << endl;\n    cout << 3 + 4 << \" = \" << \"3 + 4\" << endl;\n    cout << \"a\\tb\" << endl;\n    return 0;\n}\n```",
      hint: "A quoted value is text; an unquoted value is calculated. `\\t` is one tab character.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"3 + 4 = \" << 3 + 4 << endl;\n    cout << 3 + 4 << \" = \" << \"3 + 4\" << endl;\n    cout << \"a\\tb\" << endl;\n    return 0;\n}",
      output: "3 + 4 = 7\n7 = 3 + 4\na\tb",
      explain: "Quotes decide whether C++ computes or copies. This is the most common confusion in the first week."
    },
    {
      title: "Trace the swap",
      level: 3,
      prompt: "Predict the printed values after each block, then build the program. Explain the second block in one sentence.\n\n```cpp\nint x = 1, y = 2;\nx = y;\ny = x;\ncout << x << \" \" << y << endl;\n\nx = 1; y = 2;\nint temp = x;\nx = y;\ny = temp;\ncout << x << \" \" << y << endl;\n```",
      hint: "An assignment copies a value into a box. The old value in that box is lost.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int x = 1, y = 2;\n    x = y;          // x becomes 2, and 1 is lost\n    y = x;          // y becomes 2\n    cout << x << \" \" << y << endl;   // 2 2\n\n    x = 1; y = 2;\n    int temp = x;   // keep the old x\n    x = y;          // x becomes 2\n    y = temp;       // y becomes 1\n    cout << x << \" \" << y << endl;   // 2 1\n    return 0;\n}",
      output: "2 2\n2 1",
      explain: "A swap needs a third variable, or `std::swap(x, y)`. Without it the first assignment destroys the value the second one needs."
    }
  ],
  quiz: [
    {
      q: "Which part of a computer keeps a program after the power is switched off?",
      options: ["CPU", "Memory (RAM)", "Storage", "The monitor"],
      answer: 2,
      explain: "Storage such as an SSD keeps files without power. Memory is wiped."
    },
    {
      q: "What does the compiler do with a line that starts with `//`?",
      options: ["Prints it", "Ignores it", "Stores it in a variable", "Runs it"],
      answer: 1,
      explain: "A comment is for people. The compiler removes it before translation."
    },
    {
      q: "Which command builds `hello.cpp` with C++17 into `hello`?",
      options: ["`g++ hello.cpp`", "`g++ -std=c++17 hello.cpp -o hello`", "`run hello.cpp`", "`g++ hello`"],
      answer: 1,
      explain: "`-std=c++17` selects the language version and `-o` names the executable."
    },
    {
      q: "A program builds, runs, and prints `Average: 3` when the answer should be `3.5`. What kind of error is this?",
      options: ["Syntax error", "Linker error", "Logic error", "Runtime error"],
      answer: 2,
      explain: "The compiler found nothing wrong. Integer division made the value wrong."
    },
    {
      q: "What does `cin >> age` require to read a whole number into an `int`?",
      options: ["The input must be digits", "The input must be quoted", "The reader must press Enter twice", "Nothing special"],
      answer: 0,
      explain: "`cin` must find digits. Text that does not fit the type puts the stream into a failed state."
    }
  ]
});

window.CURRICULUM.add({
  id: 2,
  part: 1,
  title: "Elementary Programming",
  subtitle: "Types, variables, arithmetic, and the reading and printing of values.",
  objectives: [
    "Declare variables of the basic types and choose a legal, meaningful name.",
    "Evaluate arithmetic expressions, including integer division and `%`.",
    "Convert between `int` and `double` deliberately, not by accident.",
    "Read numbers with `cin` and print them with `cout`, `setprecision`, and `setw`."
  ],
  sections: [
    {
      id: "2.1",
      title: "Variables, Identifiers, and Types",
      body: [
        "A **variable** is a named box in memory. You declare it with a type: `int count = 0;`. The type fixes the size of the box and the operations that make sense on it.",
        "The basic types you need now are `int` (whole numbers), `double` (decimal numbers), `char` (one character), `bool` (true or false), and `string` (text). `long long` holds bigger integers than `int` on most systems, and `<cstdint>` gives exact sizes such as `int32_t`.",
        "Names follow three rules: they start with a letter or an underscore, they contain only letters, digits and underscores, and they are case sensitive. `Total`, `total` and `TOTAL` are three different names. A name must not be a keyword such as `int`, `for`, or `class`.",
        "An assignment is not an equation. `count = count + 1;` is sensible: read the old value, add one, store the result in the same box. `=` means store, never equals.",
        "A local variable that you declare and never initialise holds whatever was in that memory. Some compilers zero it; most do not. Always initialise: `int total = 0;`."
      ],
      code: [
        {
          title: "Listing 2.1",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int count = 0;\n    count = count + 1;   // read, add, store\n    count += 1;          // the same thing, shorter\n    ++count;             // one more\n    cout << \"count = \" << count << endl;\n\n    double price = 2.50;\n    char grade = 'A';\n    bool passed = true;\n    cout << price << \" \" << grade << \" \" << passed << endl;\n    return 0;\n}",
          output: "count = 3\n2.5 A 1"
        }
      ],
      callout: {
        type: "warning",
        title: "`bool` prints as a number",
        text: "`cout << true` writes `1`. Add `boolalpha` once (`cout << boolalpha;`) and booleans print as `true` and `false`."
      },
      keypoints: [
        "A declaration names a type, a variable, and often an initial value.",
        "Uninitialised local variables hold unknown values.",
        "`=` stores; `==` compares."
      ]
    },
    {
      id: "2.2",
      title: "Expressions, Integer Division, and Precedence",
      body: [
        "C++ has the arithmetic operators you expect, and one rule you must learn early: **the type of the operands decides the type of the result**.",
        "| Operator | Meaning | Example | Result |\n| --- | --- | --- | --- |\n| `+` | addition | `7 + 2` | `9` |\n| `-` | subtraction | `7 - 2` | `5` |\n| `*` | multiplication | `7 * 2` | `14` |\n| `/` | division | `7 / 2` | `3` |\n| `%` | remainder | `7 % 2` | `1` |\n| `++` | add one | `++n` | `n + 1` |",
        "`7 / 2` is `3`, because both operands are `int`. To get a real answer, make one side a decimal: `7 / 2.0` is `3.5`. `%` works on integers and gives the remainder; `7 % 2` is `1`, and `n % 10` gives the last digit of a positive number.",
        "Precedence, highest first: parentheses, unary operators (`++`, `--`, `!`, unary `-`), `*` `/` `%`, `+` `-`, comparisons, `&&`, `||`, assignment. Operators of equal precedence group left to right.",
        "`=` is right associative and has the lowest precedence, so `a = b = 3` stores 3 in both. `x += 2` is a short form of `x = x + 2`. The family is `+=`, `-=`, `*=`, `/=`, `%=`.",
        "Integer overflow is real. An `int` holds roughly -2.1 to 2.1 thousand million. When a sum passes that limit, the value wraps around, and no exception is thrown. Chapter 18 returns to this."
      ],
      code: [
        {
          title: "Listing 2.2",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << 7 / 2 << \" \" << 7 % 2 << \" \" << 7.0 / 2 << endl;\n    cout << 6 / 2 << \" \" << 6.0 / 2 << endl;\n    cout << 1 + 2 * 3 * 3 << endl;\n    cout << (1 + 2) * 3 * 3 << endl;\n\n    int n = 10;\n    n += 5;\n    n--;\n    cout << n << endl;\n    return 0;\n}",
          output: "3 1 3.5\n3 3\n19\n27\n14"
        }
      ],
      callout: {
        type: "tip",
        title: "Divisibility test",
        text: "`n % 2 == 0` is true exactly when `n` is even. `n % 10` gives the last digit and `n / 10` removes it. These two tricks power dozens of exercises in this book."
      }
    },
    {
      id: "2.3",
      title: "Numeric Conversion and Rounding",
      body: [
        "C++ converts between numeric types when you mix them and when you assign one type to another. Some conversions are safe, some lose information.",
        "- `int` to `double`: always safe for values below about 2 to the 53rd power.",
        "- `double` to `int` in an assignment: the fraction is **truncated toward zero**. `int x = 3.99;` gives 3, and `-3.99` gives -3.",
        "- Large `double` to `int`: undefined if the value does not fit.",
        "Say what you mean with a cast: `static_cast<int>(x)` shows the reader that a conversion is intended. Do not rely on implicit narrowing, and turn on `-Wconversion` to be told about it.",
        "`round(2.5)` is 3 and `round(3.5)` is 4, because `round` moves away from zero at the half. `floor` moves down, `ceil` moves up, and `fabs` gives the absolute value. All four live in `<cmath>`.",
        "Doubles store an approximation. `0.1 + 0.2` is not exactly `0.3`. Never test two doubles for equality; compare their difference with a small tolerance."
      ],
      code: [
        {
          title: "Listing 2.3",
          code: "#include <iostream>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    cout << static_cast<int>(3.99) << \" \" << static_cast<int>(-3.99) << endl;\n    cout << static_cast<double>(7) / 2 << endl;\n    cout << round(2.5) << \" \" << round(3.5) << endl;\n    cout << (fabs((0.1 + 0.2) - 0.3) < 1e-9) << endl;\n    return 0;\n}",
          output: "3 -3\n3.5\n3 4\n1"
        }
      ],
      callout: {
        type: "warning",
        title: "A cast does not round",
        text: "`static_cast<int>(3.99)` is 3. If you want the nearest whole number, use `round(3.99)`, which gives 4, then cast if you need an `int`."
      }
    },
    {
      id: "2.4",
      title: "Reading Input with cin",
      body: [
        "`cin >> x` reads one value and skips leading whitespace. It works for `int`, `double`, `char`, `string`, and more. Several reads can be chained: `cin >> width >> height;`.",
        "`cin` cannot read into a `string` with spaces. It stops at the first space. For a whole line, use `getline(cin, line)`.",
        "Mixing `>>` and `getline` is the classic trap: `>>` leaves the newline in the stream, and the next `getline` returns an empty line. Read the leftover character first, or use `getline` for every line.",
        "If the input does not fit the type, the stream enters a **failed state**. Every later read does nothing, and the variables keep their old values. Test `if (!(cin >> x))` and recover with `cin.clear()` and `cin.ignore()`.",
        "C++ has no automatic prompt and no echo. Print the label yourself, end it with `endl`, then read."
      ],
      code: [
        {
          title: "Listing 2.4",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    double width, height;\n    cout << \"Enter width and height:\" << endl;\n    cin >> width >> height;\n    cout << \"Area: \" << width * height << endl;\n\n    int a, b;\n    cout << \"Enter two integers:\" << endl;\n    cin >> a >> b;\n    cout << \"Sum: \" << a + b << endl;\n    return 0;\n}",
          stdin: "2.5 4\n3 9",
          output: "Enter width and height:\nArea: 10\nEnter two integers:\nSum: 12"
        }
      ],
      callout: {
        type: "note",
        title: "Why the output has no typed values in it",
        text: "The box above shows what the program prints. When you run it here, the values come from the program's input, and `cin` does not echo them. In a terminal you would also see your own typing."
      }
    },
    {
      id: "2.5",
      title: "Constants, Names, and Formatted Output",
      body: [
        "Use `const` for a value that must not change: `const double PI = 3.14159;`. The compiler refuses any later assignment. Prefer a named constant to a bare number; a number with no name is called a **magic number**, and nobody can tell what it means six months later.",
        "Names should say what they hold. Use `camelCase` or `snake_case` for variables and functions, `PascalCase` for types, and `ALL_CAPS` for constants. Pick one style for the whole file.",
        "`<iomanip>` gives you control of the printed form. `fixed` prints decimals in fixed notation, `setprecision(2)` sets two digits after the point, and `setw(6)` pads the next item to six characters. `setw` applies to one item only; `fixed` and `setprecision` stay in effect.",
        "The default `cout` shows six significant digits, which is why `12.56636` prints as `12.5664`. Use `setprecision` when the reader needs a specific number of decimals."
      ],
      code: [
        {
          title: "Listing 2.5",
          code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    const double PI = 3.14159;\n    double radius = 2.0;\n\n    cout << fixed << setprecision(2);\n    cout << \"Area: \" << PI * radius * radius << endl;\n    cout << \"Total: \" << 37.5 << endl;\n    cout << \"Items: \" << setw(6) << 3 << endl;\n    return 0;\n}",
          output: "Area: 12.57\nTotal: 37.50\nItems:      3"
        }
      ],
      callout: {
        type: "tip",
        title: "Reset the format when you change it",
        text: "`fixed` and `setprecision` persist. To go back to the default, use `cout.unsetf(ios::fixed) << setprecision(6);`. Applying a format to one line and forgetting it is a common cause of odd reports."
      }
    }
  ],
  examples: [
    {
      title: "Circle area and circumference",
      statement: "Read a radius and print the area and the circumference, each with three decimals.",
      approach: [
        "Read the radius as a `double`.",
        "Use `PI * r * r` for the area and `2 * PI * r` for the circumference.",
        "Set `fixed` and `setprecision(3)` once, before the two prints."
      ],
      code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    const double PI = 3.14159;\n    double radius;\n    cout << \"Radius:\" << endl;\n    cin >> radius;\n\n    cout << fixed << setprecision(3);\n    cout << \"Area: \" << PI * radius * radius << endl;\n    cout << \"Circumference: \" << 2 * PI * radius << endl;\n    return 0;\n}",
      stdin: "2.5",
      output: "Radius:\nArea: 19.635\nCircumference: 15.708",
      discussion: "`radius * radius` is clearer than `pow(radius, 2)` and exact for this use. `pow` returns a `double` and is meant for real exponents."
    },
    {
      title: "Fahrenheit to Celsius",
      statement: "Read a temperature in Fahrenheit and print the Celsius value with one decimal.",
      approach: [
        "The formula is `c = 5.0 / 9 * (f - 32)`.",
        "Keep the subtraction in parentheses: the conversion happens before scaling.",
        "Use `5.0 / 9`, not `5 / 9`, which is `0` in integer arithmetic."
      ],
      code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    double fahrenheit;\n    cout << \"Fahrenheit:\" << endl;\n    cin >> fahrenheit;\n\n    double celsius = 5.0 / 9 * (fahrenheit - 32);\n    cout << fixed << setprecision(1);\n    cout << fahrenheit << \" F = \" << celsius << \" C\" << endl;\n    return 0;\n}",
      stdin: "98.6",
      output: "Fahrenheit:\n98.6 F = 37.0 C",
      discussion: "Writing `5 / 9` would make every temperature print `0.0 C`. The compiler gives no warning for that, because the expression is legal."
    },
    {
      title: "Coins from cents",
      statement: "Read an amount in cents and print the fewest half-dollars, quarters, dimes, nickels, and pennies that make it.",
      approach: [
        "Work from the largest coin down.",
        "Count with integer division and remove the used amount with `%`."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int cents;\n    cout << \"Cents:\" << endl;\n    cin >> cents;\n\n    int half = cents / 50;\n    cents %= 50;\n    int quarter = cents / 25;\n    cents %= 25;\n    int dime = cents / 10;\n    cents %= 10;\n    int nickel = cents / 5;\n    int penny = cents % 5;\n\n    cout << \"Halfs: \" << half << endl;\n    cout << \"Quarters: \" << quarter << endl;\n    cout << \"Dimes: \" << dime << endl;\n    cout << \"Nickels: \" << nickel << endl;\n    cout << \"Pennies: \" << penny << endl;\n    return 0;\n}",
      stdin: "289",
      output: "Cents:\nHalfs: 5\nQuarters: 1\nDimes: 1\nNickels: 0\nPennies: 4",
      discussion: "Greedy subtraction works because each coin is at least twice the next. Chapter 19 uses the same idea to study when a greedy choice fails."
    }
  ],
  problems: [
    {
      title: "Average of three numbers",
      level: 1,
      prompt: "Read three integers and print their average with two decimals.",
      hint: "`(a + b + c) / 3` is integer division. Divide by `3.0` instead.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int a, b, c;\n    cout << \"Enter three integers:\" << endl;\n    cin >> a >> b >> c;\n    cout << fixed << setprecision(2);\n    cout << (a + b + c) / 3.0 << endl;\n    return 0;\n}",
      stdin: "4 7 10",
      output: "Enter three integers:\n7.00",
      explain: "One operand is `double`, so the whole division is real. The parentheses are needed: `a + b + c / 3.0` divides only `c`."
    },
    {
      title: "Time until midnight",
      level: 2,
      prompt: "Read hours, minutes, and seconds on a 24-hour clock. Print the number of seconds left until midnight.",
      hint: "Midnight is 24 * 3600 seconds after the start of the day.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int h, m, s;\n    cout << \"Enter hours minutes seconds:\" << endl;\n    cin >> h >> m >> s;\n    int now = h * 3600 + m * 60 + s;\n    int left = 24 * 3600 - now;\n    cout << \"Seconds to midnight: \" << left << endl;\n    return 0;\n}",
      stdin: "22 15 30",
      output: "Enter hours minutes seconds:\nSeconds to midnight: 6270",
      explain: "Convert everything to one unit first. Mixed units are the source of most arithmetic errors."
    },
    {
      title: "Reverse the digits",
      level: 2,
      prompt: "Read a three-digit integer and print its digits in reverse order as a number, so `123` becomes `321`. Use `/` and `%` only.",
      hint: "`n % 10` gives the last digit; `n / 10` removes it.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 123;\n    int hundreds = n / 100;\n    int tens = (n / 10) % 10;\n    int ones = n % 10;\n    cout << hundreds + tens * 10 + ones * 100 << endl;\n    return 0;\n}",
      output: "321",
      explain: "Extract each digit once and rebuild the number from its place values. Do not use `to_string`; the point is place value."
    },
    {
      title: "Predict the output",
      level: 2,
      prompt: "Write the exact output of each line, then build the program to check.\n\n```cpp\ncout << 10 / 3 << \" \" << 10 % 3 << \" \" << 10 / 3.0 << endl;\ncout << static_cast<int>(7.8) + static_cast<int>(round(7.8)) << endl;\ncout << 1.0 + 2 + 3 << endl;\n```",
      hint: "`static_cast<int>` truncates. `round` rounds. A whole `double` prints without a decimal part.",
      solution: "#include <iostream>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    cout << 10 / 3 << \" \" << 10 % 3 << \" \" << 10 / 3.0 << endl;\n    cout << static_cast<int>(7.8) + static_cast<int>(round(7.8)) << endl;\n    cout << 1.0 + 2 + 3 << endl;\n    return 0;\n}",
      output: "3 1 3.33333\n15\n6",
      explain: "`10 / 3.0` prints with six significant digits by default. `7 + 8` is 15. `6.0` prints as `6`, because the default format drops a zero fraction."
    },
    {
      title: "Find the integer division bug",
      level: 2,
      prompt: "This program prints `3` when the reader enters `3` and `4`, but the average is `3.5`. Explain the cause and repair the program.\n\n```cpp\nint a, b;\ncin >> a >> b;\ncout << \"Average: \" << (a + b) / 2 << endl;\n```",
      hint: "Both operands of the division are `int`.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cout << \"Enter two integers:\" << endl;\n    cin >> a >> b;\n    cout << fixed << setprecision(1);\n    cout << \"Average: \" << (a + b) / 2.0 << endl;\n    return 0;\n}",
      stdin: "3 4",
      output: "Enter two integers:\nAverage: 3.5",
      explain: "Dividing by `2.0` makes one operand a `double`, so the division keeps the fraction. Casting the sum with `static_cast<double>(a + b) / 2` works too."
    },
    {
      title: "Compound growth",
      level: 3,
      prompt: "An account starts at 1000 dollars and earns 10 percent each year. Print the balance after 3 years with two decimals, using one formula. Then check the answer by multiplying year by year in a loop.",
      hint: "`pow(base, exponent)` needs `<cmath>`. Multiply by `1 + rate` three times for the loop.",
      solution: "#include <iostream>\n#include <iomanip>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    double principal = 1000.0;\n    double rate = 0.10;\n\n    double balance = principal * pow(1 + rate, 3);\n    double check = principal;\n    for (int year = 0; year < 3; year++) {\n        check = check * (1 + rate);\n    }\n\n    cout << fixed << setprecision(2);\n    cout << \"After 3 years: \" << balance << endl;\n    cout << \"Check: \" << check << endl;\n    return 0;\n}",
      output: "After 3 years: 1331.00\nCheck: 1331.00",
      explain: "Two methods that must agree is the cheapest way to trust a formula. Here both give 1331.00, because 1331 is exact enough to survive the rounding."
    }
  ],
  quiz: [
    {
      q: "Which declaration is legal in C++?",
      options: ["`int 2total = 0;`", "`int total price = 0;`", "`int total_price = 0;`", "`int class = 0;`"],
      answer: 2,
      explain: "A name cannot start with a digit, contain a space, or be a keyword. Underscores are allowed."
    },
    {
      q: "What is `17 / 5` in C++?",
      options: ["3.4", "3", "4", "2"],
      answer: 1,
      explain: "Both operands are `int`, so the division is integer division and the fraction is dropped."
    },
    {
      q: "What does `7 % 3` give?",
      options: ["2", "1", "2.33", "0"],
      answer: 1,
      explain: "7 = 2 * 3 + 1, so the remainder is 1."
    },
    {
      q: "`cin >> age` with `int age` and the reader types `twenty`. What happens?",
      options: ["age becomes 20", "The stream fails and later reads do nothing", "The program stops with an exception", "age becomes 0"],
      answer: 1,
      explain: "No digits were read, so `cin` sets the fail state. Test with `if (!(cin >> age))` and clear the stream."
    },
    {
      q: "Which line prints `3.50`?",
      options: ["`cout << 3.5;`", "`cout << fixed << setprecision(2) << 3.5;`", "`cout << setw(2) << 3.5;`", "`cout << 3.5 << setprecision(2);`"],
      answer: 1,
      explain: "`fixed` with `setprecision(2)` gives two digits after the point, even when the value ends in zero."
    },
    {
      q: "`const int LIMIT = 10;` then `LIMIT = 12;` does what?",
      options: ["Compiles and sets 12", "Compiles with a warning", "Fails to compile", "Resets to 10 at run time"],
      answer: 2,
      explain: "A `const` variable cannot be assigned after its initialisation. The compiler rejects the line."
    }
  ]
});
