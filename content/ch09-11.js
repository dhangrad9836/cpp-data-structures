/* Chapters 9-11 — Objects and classes; object-oriented thinking; pointers and dynamic memory. */

window.CURRICULUM.add({
  id: 9,
  part: 2,
  title: "Objects and Classes",
  subtitle: "A class is a blueprint. An object is a thing built from it, with its own data and its own member functions.",
  objectives: [
    "Declare a class with private data and public member functions.",
    "Write constructors, including a default constructor and one with an initialiser list.",
    "Use const member functions and explain what they promise.",
    "Pass objects to functions, return them, and keep an array of objects.",
    "Use static data members and static member functions."
  ],
  sections: [
    {
      id: "9.1",
      title: "Why Objects?",
      body: [
        "A program often needs several values that belong together. A bank account has an owner and a balance. A rectangle has a width and a height. Keeping those values in separate variables works until there are two accounts, then ten, then a thousand.",
        "The old answer is **parallel data**: one array of owners, one array of balances, and functions that take both arrays. Every function must agree on the same index convention. Add one more field and every function changes.",
        "A class fixes this. It puts the data and the functions that use that data in one place. The data members are usually **private**, and the member functions are usually **public**. The class is the description; an **object** is one variable of that class.",
        "| Without classes | With classes |\n| --- | --- |\n| Data in one place, functions in another | Data and behaviour travel together |\n| Every function needs every array | A member function sees its own object |\n| Two accounts need duplicate code | Two accounts are two objects of one class |"
      ],
      code: [
        {
          title: "Listing 9.1 — one class, two accounts",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Account {\nprivate:\n    string owner;\n    double balance;\npublic:\n    Account(string name, double start) : owner(name), balance(start) {}\n    void deposit(double amount) {\n        balance += amount;\n    }\n    void report() const {\n        cout << owner << \" has \" << balance << endl;\n    }\n};\n\nint main() {\n    Account ada(\"Ada\", 0);\n    ada.deposit(50);\n    ada.report();\n\n    Account grace(\"Grace\", 10);\n    grace.report();\n    return 0;\n}",
          output: "Ada has 50\nGrace has 10"
        }
      ],
      callout: {
        type: "key",
        title: "One object, one state",
        text: "`ada` and `grace` are separate objects. A change inside `ada` cannot touch `grace`, because each object has its own copy of the data members."
      },
      keypoints: [
        "A class describes data and behaviour; an object is an instance of the class.",
        "Private data members can only be reached through member functions.",
        "Two objects of the same class hold separate data."
      ]
    },
    {
      id: "9.2",
      title: "Defining a Class",
      body: [
        "A class declaration lists its members. `private:` marks the members that only the class itself may use. `public:` marks the members that any code may call. The default is private for a `class` and public for a `struct`.",
        "Member functions can be defined inside the class body. They can also be declared inside and defined outside with the scope operator: `double Rectangle::area() const { ... }`. The `Rectangle::` part tells the compiler which class the function belongs to.",
        "The convention is to keep data private and offer a small public interface. A caller then depends on the functions, not on the layout of the data. You can change the data later without breaking the caller.",
        "Every member function has access to the object it was called on. In C++ that object is named `*this`, and `this` is a pointer to it."
      ],
      code: [
        {
          title: "Listing 9.2 — a class with out-of-line definitions",
          code: "#include <iostream>\nusing namespace std;\n\nclass Rectangle {\nprivate:\n    double width;\n    double height;\npublic:\n    Rectangle(double w, double h);\n    double area() const;\n    double perimeter() const;\n};\n\nRectangle::Rectangle(double w, double h) {\n    width = w;\n    height = h;\n}\n\ndouble Rectangle::area() const {\n    return width * height;\n}\n\ndouble Rectangle::perimeter() const {\n    return 2 * (width + height);\n}\n\nint main() {\n    Rectangle r(3, 4);\n    cout << \"area \" << r.area() << endl;\n    cout << \"perimeter \" << r.perimeter() << endl;\n    return 0;\n}",
          output: "area 12\nperimeter 14"
        }
      ],
      walkthrough: {
        title: "One object, two calls",
        code: "#include <iostream>\nusing namespace std;\n\nclass Counter {\nprivate:\n    int value;\npublic:\n    Counter() { value = 0; }\n    void bump() { value = value + 1; }\n    int get() const { return value; }\n};\n\nint main() {\n    Counter c;\n    c.bump();\n    c.bump();\n    cout << c.get() << endl;\n    return 0;\n}",
        steps: [
          { line: 14, vars: { "c.value": "0" }, note: "`Counter c;` calls the default constructor, which sets `value` to 0." },
          { line: 15, vars: { "c.value": "1" }, note: "`bump()` runs on `c`, so `this` points at `c` and only `c.value` changes." },
          { line: 16, vars: { "c.value": "2" }, note: "A second call adds one more." },
          { line: 17, vars: { "c.value": "2" }, note: "`get()` is const: it may read `value` but not write it. It returns 2, which is printed." }
        ]
      },
      callout: {
        type: "warning",
        title: "Forgetting the semicolon after the class",
        text: "A class declaration ends with `};`, semicolon included. That one character is a common reason for a strange error on the next line."
      }
    },
    {
      id: "9.3",
      title: "Constructors",
      body: [
        "A **constructor** runs automatically when an object is created. It has the same name as the class and no return type. Its job is to leave the object in a valid state.",
        "A constructor with no parameters is the **default constructor**. A constructor with parameters is a **parameterised constructor**. You may declare several, as long as their parameter lists differ.",
        "The **initialiser list** sets data members before the body runs: `Point(int x, int y) : x(x), y(y) {}`. The compiler requires it for `const` members and reference members. It is also the normal style for simple assignment.",
        "The compiler also generates a **copy constructor**, which copies each member when you write `Student b = a;` or pass an object by value. For a class that holds only ordinary values, the generated copy is correct."
      ],
      code: [
        {
          title: "Listing 9.3 — three constructors at work",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Student {\nprivate:\n    string name;\n    int score;\npublic:\n    Student() : name(\"unknown\"), score(0) {}\n    Student(string n, int s) : name(n), score(s) {}\n    void show() const { cout << name << \": \" << score << endl; }\n};\n\nint main() {\n    Student a;\n    Student b(\"Ada\", 92);\n    Student c = b;\n    a.show();\n    b.show();\n    c.show();\n    return 0;\n}",
          output: "unknown: 0\nAda: 92\nAda: 92"
        }
      ],
      walkthrough: {
        title: "The initialiser list runs before the body",
        code: "#include <iostream>\nusing namespace std;\n\nclass Point {\nprivate:\n    int x;\n    int y;\npublic:\n    Point(int x, int y) : x(x), y(y) {}\n    int getX() const { return x; }\n    int getY() const { return y; }\n};\n\nint main() {\n    Point p(3, 4);\n    cout << p.getX() << \" \" << p.getY() << endl;\n    return 0;\n}",
        steps: [
          { line: 15, vars: { "p.x": "3", "p.y": "4" }, note: "The parameters 3 and 4 reach the initialiser list, which copies them into the members `x` and `y`." },
          { line: 16, vars: { "p.x": "3", "p.y": "4" }, note: "The two const getters return the stored values. The line prints `3 4`." }
        ]
      },
      callout: {
        type: "note",
        title: "Writing one constructor removes the default",
        text: "If you declare any constructor, the compiler stops generating the default one. `Student s;` then fails until you write a constructor that takes no arguments."
      },
      keypoints: [
        "A constructor has the class name and no return type.",
        "The initialiser list is required for const and reference members.",
        "The compiler generates a copy constructor when you do not write one."
      ]
    },
    {
      id: "9.4",
      title: "const Member Functions and Encapsulation",
      body: [
        "A `const` after the parameter list means the function promises not to change the object: `double getBalance() const;`. The compiler enforces that promise and refuses any assignment to a data member inside the function.",
        "This matters because a `const` object, or a `const` reference to an object, may only call `const` member functions. Mark every function that only reads as `const`, or the class becomes awkward to use in larger programs.",
        "A **getter** reads one member. A **setter** writes one member. The value of a setter is the check inside it: it can reject or repair an impossible value, so the object keeps its **invariant** — the rule that must always be true for the object to make sense.",
        "Encapsulation is not secrecy. A private member is not hidden from a determined reader of the source. It simply cannot be reached by accident from outside the class, so every change goes through the code you control."
      ],
      code: [
        {
          title: "Listing 9.4 — a setter that keeps an invariant",
          code: "#include <iostream>\nusing namespace std;\n\nclass Temperature {\nprivate:\n    double celsius;\npublic:\n    Temperature(double c = 0) { setCelsius(c); }\n    void setCelsius(double c) {\n        if (c < -273.15) c = -273.15;\n        celsius = c;\n    }\n    double getCelsius() const { return celsius; }\n    double getFahrenheit() const { return celsius * 9.0 / 5 + 32; }\n};\n\nint main() {\n    Temperature t(25);\n    cout << t.getCelsius() << \" C = \" << t.getFahrenheit() << \" F\" << endl;\n    t.setCelsius(-500);\n    cout << t.getCelsius() << \" C\" << endl;\n    return 0;\n}",
          output: "25 C = 77 F\n-273.15 C"
        }
      ],
      callout: {
        type: "tip",
        title: "Mark getters const from the start",
        text: "Adding `const` later means changing the class and every caller that holds a const reference. It costs nothing to write it the first time."
      },
      keypoints: [
        "A const member function cannot modify the object.",
        "Const objects and const references can only call const member functions.",
        "A setter is the place to enforce the class invariant."
      ]
    },
    {
      id: "9.5",
      title: "Objects as Arguments and Arrays of Objects",
      body: [
        "An object can be passed to a function like any other value. Passing by value **copies** the object, so the function works on a copy. Passing by reference, `Rectangle&`, lets the function change the caller's object.",
        "Most parameters should be `const Rectangle&`: no copy is made, and the function still cannot modify the object. That combination is the default choice for an object parameter that is only read.",
        "A function can return an object by value: `Rectangle scaled(double f) const` builds a new object and returns it. The compiler copies or moves it out safely.",
        "An array of objects works like an array of numbers. Each element is a full object, so it must be constructed. `Rectangle shelf[3] = { Rectangle(2, 3), ... };` builds all three at once."
      ],
      code: [
        {
          title: "Listing 9.5 — an array of objects, a reference parameter, a returned object",
          code: "#include <iostream>\nusing namespace std;\n\nclass Rectangle {\nprivate:\n    double width, height;\npublic:\n    Rectangle(double w = 0, double h = 0) : width(w), height(h) {}\n    double area() const { return width * height; }\n    Rectangle scaled(double factor) const {\n        return Rectangle(width * factor, height * factor);\n    }\n};\n\nvoid printArea(const Rectangle& r) {\n    cout << \"area \" << r.area() << endl;\n}\n\nint main() {\n    Rectangle shelf[3] = { Rectangle(2, 3), Rectangle(1.5, 4), Rectangle(5, 2) };\n    double total = 0;\n    for (int i = 0; i < 3; i++) {\n        printArea(shelf[i]);\n        total += shelf[i].area();\n    }\n    Rectangle big = shelf[0].scaled(2);\n    cout << \"scaled area \" << big.area() << endl;\n    cout << \"total \" << total << endl;\n    return 0;\n}",
          output: "area 6\narea 6\narea 10\nscaled area 24\ntotal 22"
        }
      ],
      callout: {
        type: "warning",
        title: "Pass by value copies the whole object",
        text: "A large object copied at every call costs time and memory. Use `const ClassName&` for read-only parameters unless the function needs its own copy."
      }
    },
    {
      id: "9.6",
      title: "Static Members",
      body: [
        "A **static data member** belongs to the class, not to any one object. Every object shares that single copy. Declare it with `static` inside the class, then define it once outside: `int Widget::count = 0;`.",
        "A **static member function** can be called with the class name, `Widget::total()`, and has no `this` pointer. It can use static data members but not ordinary ones, because there is no object to take them from.",
        "Static members are the natural place for a counter of how many objects exist, a shared configuration value, or a factory function that creates an object and returns it."
      ],
      code: [
        {
          title: "Listing 9.6 — a counter shared by every object",
          code: "#include <iostream>\nusing namespace std;\n\nclass Widget {\nprivate:\n    int id;\npublic:\n    static int count;\n    Widget() : id(++count) {}\n    int getId() const { return id; }\n    static int total() { return count; }\n};\n\nint Widget::count = 0;\n\nint main() {\n    Widget a, b, c;\n    cout << \"created \" << Widget::total() << endl;\n    cout << \"ids \" << a.getId() << \" \" << b.getId() << \" \" << c.getId() << endl;\n    return 0;\n}",
          output: "created 3\nids 1 2 3"
        }
      ],
      callout: {
        type: "note",
        title: "One definition, outside the class",
        text: "The line `int Widget::count = 0;` must appear exactly once in the program. Leaving it out gives a link error; repeating it gives a duplicate definition."
      }
    }
  ],
  examples: [
    {
      title: "A bank account that refuses an overdraft",
      statement: "Write a class that holds an owner and a balance, accepts deposits, and allows a withdrawal only when the balance covers it.",
      approach: [
        "Keep `owner` and `balance` private.",
        "Make `withdraw` return a `bool` so the caller learns whether the request succeeded.",
        "Read the balance through a const getter."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass BankAccount {\nprivate:\n    string owner;\n    double balance;\npublic:\n    BankAccount(string o, double b) : owner(o), balance(b) {}\n    void deposit(double amount) {\n        if (amount > 0) balance += amount;\n    }\n    bool withdraw(double amount) {\n        if (amount <= 0 || amount > balance) return false;\n        balance -= amount;\n        return true;\n    }\n    double getBalance() const { return balance; }\n    string getOwner() const { return owner; }\n};\n\nint main() {\n    BankAccount acc(\"Ada\", 100);\n    acc.deposit(50);\n    cout << acc.getOwner() << \": \" << acc.getBalance() << endl;\n    if (!acc.withdraw(500)) cout << \"withdrawal refused\" << endl;\n    if (acc.withdraw(120)) cout << \"withdrawal ok\" << endl;\n    cout << acc.getBalance() << endl;\n    return 0;\n}",
      output: "Ada: 150\nwithdrawal refused\nwithdrawal ok\n30",
      discussion: "A `bool` return keeps the decision in the caller, where the message belongs. A class that prints its own errors cannot be reused in a program without a screen."
    },
    {
      title: "A circle that repairs its own radius",
      statement: "Write a Circle class. A radius of zero or less is impossible, so replace it with 1. Print the area and circumference with three decimals, then change the radius and print it again.",
      approach: [
        "Validate in the constructor, not only in the setter.",
        "Keep every reading function `const`.",
        "Set `fixed` and `setprecision(3)` once, before printing."
      ],
      code: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nclass Circle {\nprivate:\n    double radius;\npublic:\n    Circle(double r) : radius(r > 0 ? r : 1) {}\n    void setRadius(double r) { if (r > 0) radius = r; }\n    double getRadius() const { return radius; }\n    double area() const { return 3.14159 * radius * radius; }\n    double circumference() const { return 2 * 3.14159 * radius; }\n};\n\nint main() {\n    Circle c(2.5);\n    cout << fixed << setprecision(3);\n    cout << \"area \" << c.area() << endl;\n    cout << \"circumference \" << c.circumference() << endl;\n    c.setRadius(-4);\n    cout << \"radius \" << c.getRadius() << endl;\n    return 0;\n}",
      output: "area 19.635\ncircumference 15.708\nradius 2.500",
      discussion: "`setRadius(-4)` leaves the radius at 2.5. A caller that tries an impossible value gets a working object, not a broken one."
    },
    {
      title: "A roster of students",
      statement: "Create an array of four Student objects. Print the average score and the name of the best student.",
      approach: [
        "Give Student a default constructor so the array can be created.",
        "Fill the array with a brace initialiser.",
        "Walk the array once, adding scores and tracking the best."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Student {\nprivate:\n    string name;\n    int score;\npublic:\n    Student() : name(\"\"), score(0) {}\n    Student(string n, int s) : name(n), score(s) {}\n    string getName() const { return name; }\n    int getScore() const { return score; }\n};\n\nint main() {\n    Student roster[4] = {\n        Student(\"Ada\", 90), Student(\"Grace\", 85),\n        Student(\"Linus\", 78), Student(\"Ken\", 95)\n    };\n    int total = 0;\n    string best = roster[0].getName();\n    int top = roster[0].getScore();\n    for (int i = 0; i < 4; i++) {\n        total += roster[i].getScore();\n        if (roster[i].getScore() > top) {\n            top = roster[i].getScore();\n            best = roster[i].getName();\n        }\n    }\n    cout << \"average \" << total / 4 << endl;\n    cout << \"best \" << best << \" \" << top << endl;\n    return 0;\n}",
      output: "average 87\nbest Ken 95",
      discussion: "The default constructor is not decoration here: `Student roster[4];` needs it. The next chapter uses composition to put a roster inside another class."
    }
  ],
  problems: [
    {
      title: "Rectangle class",
      level: 1,
      prompt: "Write a `Rectangle` class with private width and height and const `area()` and `perimeter()` functions. Create a 3 by 4 rectangle and print both values on one line.",
      hint: "Put the data in `private:` and the two functions in `public:`, each ending in `const`.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Rectangle {\nprivate:\n    double width, height;\npublic:\n    Rectangle(double w, double h) : width(w), height(h) {}\n    double area() const { return width * height; }\n    double perimeter() const { return 2 * (width + height); }\n};\n\nint main() {\n    Rectangle r(3, 4);\n    cout << \"area \" << r.area() << \" perimeter \" << r.perimeter() << endl;\n    return 0;\n}",
      output: "area 12 perimeter 14",
      explain: "Both functions only read, so both are `const`. That lets them run on a const object later."
    },
    {
      title: "Account with a refused withdrawal",
      level: 2,
      prompt: "Create an account for Grace with 200 dollars. Print the owner and balance, withdraw 50, then try to withdraw 500 and print `refused` when the request fails. Print the final balance.",
      hint: "Make `withdraw` return a `bool`, and test the result with `if`.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass BankAccount {\nprivate:\n    string owner;\n    double balance;\npublic:\n    BankAccount(string o, double b) : owner(o), balance(b) {}\n    bool withdraw(double amount) {\n        if (amount <= 0 || amount > balance) return false;\n        balance -= amount;\n        return true;\n    }\n    double getBalance() const { return balance; }\n    string getOwner() const { return owner; }\n};\n\nint main() {\n    BankAccount acc(\"Grace\", 200);\n    cout << acc.getOwner() << \" \" << acc.getBalance() << endl;\n    if (acc.withdraw(50)) cout << \"ok\" << endl;\n    if (!acc.withdraw(500)) cout << \"refused\" << endl;\n    cout << acc.getBalance() << endl;\n    return 0;\n}",
      output: "Grace 200\nok\nrefused\n150",
      explain: "The guard checks the amount and the balance together. Nothing is subtracted on the refused path."
    },
    {
      title: "Circle with const getters",
      level: 1,
      prompt: "Write a Circle class with a const `getRadius()`, `area()`, and `circumference()`. Use radius 1.5 and print the area and circumference with two decimals.",
      hint: "`fixed` and `setprecision(2)` need `<iomanip>`.",
      solution: "#include <iostream>\n#include <iomanip>\nusing namespace std;\n\nclass Circle {\nprivate:\n    double radius;\npublic:\n    Circle(double r) : radius(r) {}\n    double getRadius() const { return radius; }\n    double area() const { return 3.14159 * radius * radius; }\n    double circumference() const { return 2 * 3.14159 * radius; }\n};\n\nint main() {\n    Circle c(1.5);\n    cout << fixed << setprecision(2);\n    cout << \"area \" << c.area() << endl;\n    cout << \"circumference \" << c.circumference() << endl;\n    return 0;\n}",
      output: "area 7.07\ncircumference 9.42",
      explain: "The radius stays private, so it can only change through `setRadius`, where a check can live."
    },
    {
      title: "Counter with reset",
      level: 2,
      prompt: "Write a Counter class that starts at a given value and has `increment()`, `decrement()`, and `reset()`. A decrement below zero is ignored. Start at 3, increment twice, print, decrement once, print, reset, print.",
      hint: "Guard the decrement with `if (value > 0)`.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Counter {\nprivate:\n    int value;\npublic:\n    Counter(int start) : value(start) {}\n    void increment() { value++; }\n    void decrement() { if (value > 0) value--; }\n    void reset() { value = 0; }\n    int get() const { return value; }\n};\n\nint main() {\n    Counter c(3);\n    c.increment();\n    c.increment();\n    cout << c.get() << endl;\n    c.decrement();\n    cout << c.get() << endl;\n    c.reset();\n    cout << c.get() << endl;\n    return 0;\n}",
      output: "5\n4\n0",
      explain: "Each public function is one small action. The caller never touches `value` directly."
    },
    {
      title: "Temperature with a floor",
      level: 2,
      prompt: "Write a Temperature class with a setter that refuses values below -273.15. Create it at -300, print both scales, then set 100 and print Fahrenheit.",
      hint: "Call the validating setter from the constructor so the rule applies everywhere.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Temperature {\nprivate:\n    double celsius;\npublic:\n    Temperature(double c) { set(c); }\n    void set(double c) {\n        if (c < -273.15) c = -273.15;\n        celsius = c;\n    }\n    double getCelsius() const { return celsius; }\n    double getFahrenheit() const { return celsius * 9.0 / 5 + 32; }\n};\n\nint main() {\n    Temperature t(-300);\n    cout << t.getCelsius() << \" \" << t.getFahrenheit() << endl;\n    t.set(100);\n    cout << t.getFahrenheit() << endl;\n    return 0;\n}",
      output: "-273.15 -459.67\n212",
      explain: "One rule, one place. The constructor delegates to `set`, so a new object and a changed object obey the same check."
    },
    {
      title: "A fraction that adds",
      level: 3,
      prompt: "Write a Fraction class with a private numerator and denominator, a constructor that reduces the fraction, and a const `add` that returns a new Fraction. Print `1/2 + 1/3` as `5/6`.",
      hint: "Cross-multiply to add, then reduce with the greatest common divisor.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Fraction {\nprivate:\n    int num, den;\n    int gcd(int a, int b) const {\n        while (b != 0) {\n            int t = a % b;\n            a = b;\n            b = t;\n        }\n        return a;\n    }\npublic:\n    Fraction(int n, int d) : num(n), den(d == 0 ? 1 : d) {\n        int g = gcd(num < 0 ? -num : num, den < 0 ? -den : den);\n        if (g > 1) {\n            num /= g;\n            den /= g;\n        }\n    }\n    Fraction add(const Fraction& other) const {\n        return Fraction(num * other.den + other.num * den, den * other.den);\n    }\n    void show() const { cout << num << \"/\" << den << endl; }\n};\n\nint main() {\n    Fraction a(1, 2), b(1, 3);\n    Fraction c = a.add(b);\n    cout << \"1/2 + 1/3 = \";\n    c.show();\n    return 0;\n}",
      output: "1/2 + 1/3 = 5/6",
      explain: "`add` is const and returns a new object, so neither operand changes. The constructor keeps every fraction reduced, which is the class invariant."
    }
  ],
  quiz: [
    {
      q: "Which member of a class can a function in `main` read directly?",
      options: ["A private data member", "A public member function", "Both", "Neither"],
      answer: 1,
      explain: "Private members are reachable only through the class's own member functions."
    },
    {
      q: "When does a constructor run?",
      options: ["When the class is declared", "When an object is created", "When a member function is called", "When the program ends"],
      answer: 1,
      explain: "Each object is constructed once, at the point where it comes into existence."
    },
    {
      q: "What does `const` at the end of a member function mean?",
      options: ["It returns a const value", "It cannot modify the object", "It cannot take parameters", "It runs only once"],
      answer: 1,
      explain: "It promises that the object's data stays unchanged; the compiler enforces it."
    },
    {
      q: "A default constructor is one that",
      options: ["takes no arguments", "sets every member to zero", "is generated only for structs", "must be private"],
      answer: 0,
      explain: "It can be written by you or generated, but it takes no arguments."
    },
    {
      q: "You write `Student(string n, int s)`. What happens to `Student s;`?",
      options: ["It still works", "It fails: no default constructor exists", "It calls the new constructor with zero", "It creates an uninitialised object"],
      answer: 1,
      explain: "Declaring any constructor stops the compiler from generating the default one."
    },
    {
      q: "A static data member is",
      options: ["copied into each object", "shared by all objects of the class", "readable only inside main", "always const"],
      answer: 1,
      explain: "One copy exists for the whole class, and `ClassName::member` reaches it."
    }
  ]
});

window.CURRICULUM.add({
  id: 10,
  part: 2,
  title: "Object-Oriented Thinking",
  subtitle: "Designing with classes: abstraction, encapsulation, composition, and an interface you can trust.",
  objectives: [
    "Explain abstraction and encapsulation in your own words.",
    "Use `this`, const correctness, and validating setters to protect an invariant.",
    "Build a class from other objects with composition.",
    "Turn a written problem statement into a small class design.",
    "Separate an interface from its implementation."
  ],
  sections: [
    {
      id: "10.1",
      title: "Abstraction: Ask for the Result, Not the Steps",
      body: [
        "**Abstraction** means showing the caller what a thing does and hiding how it does it. A `GradeReport` knows its scores and can report an average. The caller never learns how the average is computed, or that a total and a count are kept.",
        "Good abstraction makes a program shorter and safer. The caller cannot break the total by changing the count, because neither is visible.",
        "The test of an abstraction is a sentence you can say without mentioning the data: \u201ca grade report accepts scores and reports an average and a letter grade\u201d. If you have to describe the fields, the abstraction is too thin.",
        "Chapter 9 gave you the mechanics of a class. This chapter is about the decisions: what to expose, what to hide, and what to build from what."
      ],
      code: [
        {
          title: "Listing 10.1 — the interface hides a total and a count",
          code: "#include <iostream>\nusing namespace std;\n\nclass GradeReport {\nprivate:\n    int total;\n    int count;\npublic:\n    GradeReport() : total(0), count(0) {}\n    void add(int score) {\n        if (score < 0) score = 0;\n        if (score > 100) score = 100;\n        total += score;\n        count++;\n    }\n    double average() const {\n        return count == 0 ? 0 : static_cast<double>(total) / count;\n    }\n    char letter() const {\n        double avg = average();\n        if (avg >= 90) return 'A';\n        if (avg >= 80) return 'B';\n        if (avg >= 70) return 'C';\n        return 'F';\n    }\n};\n\nint main() {\n    GradeReport r;\n    r.add(90);\n    r.add(80);\n    r.add(100);\n    cout << \"average \" << r.average() << endl;\n    cout << \"letter \" << r.letter() << endl;\n    return 0;\n}",
          output: "average 90\nletter A"
        }
      ],
      callout: {
        type: "note",
        title: "An empty report is not an error",
        text: "`average()` guards against `count == 0`, so the class cannot divide by zero. A well-designed object answers every question, even before it has data."
      }
    },
    {
      id: "10.2",
      title: "Encapsulation: Keep the Invariant True",
      body: [
        "An **invariant** is a statement that is always true for a valid object: a temperature is never below absolute zero, a course has between 0 and 12 credits, a bank balance is never negative.",
        "Encapsulation protects the invariant by forcing every change through member functions that check. That is the whole point of `private`. A public data member cannot enforce anything, because any line of code may assign to it.",
        "Validate in every entry point: the constructor, the setters, and any function that takes another object. If one path skips the check, the invariant is only a hope.",
        "The compiler helps with `const`, but it cannot check a range. Only your code can."
      ],
      code: [
        {
          title: "Listing 10.2 — one clamping rule, used everywhere",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Course {\nprivate:\n    string code;\n    int credits;\npublic:\n    Course(string c, int cr) : code(c) { setCredits(cr); }\n    void setCredits(int cr) {\n        if (cr < 0) cr = 0;\n        if (cr > 12) cr = 12;\n        credits = cr;\n    }\n    string getCode() const { return code; }\n    int getCredits() const { return credits; }\n};\n\nint main() {\n    Course c(\"CS101\", 4);\n    cout << c.getCode() << \" \" << c.getCredits() << endl;\n    c.setCredits(20);\n    cout << c.getCredits() << endl;\n    c.setCredits(-3);\n    cout << c.getCredits() << endl;\n    return 0;\n}",
          output: "CS101 4\n12\n0"
        }
      ],
      walkthrough: {
        title: "Tracing a validating setter",
        code: "#include <iostream>\nusing namespace std;\n\nclass Course {\nprivate:\n    int credits;\npublic:\n    Course(int c) : credits(0) { setCredits(c); }\n    void setCredits(int c) {\n        if (c < 0) c = 0;\n        if (c > 12) c = 12;\n        credits = c;\n    }\n    int getCredits() const { return credits; }\n};\n\nint main() {\n    Course c(20);\n    cout << c.getCredits() << endl;\n    return 0;\n}",
        steps: [
          { line: 18, vars: { "credits": "0", "c": "20" }, note: "The initialiser list sets `credits` to 0, then calls `setCredits(20)`." },
          { line: 11, vars: { "c": "20" }, note: "20 is above the maximum, so the parameter itself is reduced to 12." },
          { line: 12, vars: { "credits": "12" }, note: "Only the checked value reaches the data member." },
          { line: 19, vars: { "credits": "12" }, note: "The getter returns 12, which is printed." }
        ]
      },
      callout: {
        type: "warning",
        title: "A public data member cannot keep a rule",
        text: "If `credits` were public, `c.credits = 99;` would compile and the invariant would be gone. Privacy is what makes the check reliable."
      }
    },
    {
      id: "10.3",
      title: "The this Pointer",
      body: [
        "Inside a member function, `this` is a pointer to the object the function was called on. `this->value` and `value` name the same member, so `this` is only needed when a parameter hides a member: `Counter(int value) { this->value = value; }`.",
        "`*this` is the object itself. Returning `*this` by reference lets calls chain: `c.add(3).add(2);`. Each call works on the same object.",
        "Returning `*this` by value would copy the object on every call and break the chain, so the return type must be `Counter&`.",
        "`this` exists only inside non-static member functions. A static member function has no object, so it has no `this`."
      ],
      code: [
        {
          title: "Listing 10.3 — chaining with *this",
          code: "#include <iostream>\nusing namespace std;\n\nclass Counter {\nprivate:\n    int value;\npublic:\n    Counter(int start) : value(start) {}\n    Counter& add(int n) {\n        value += n;\n        return *this;\n    }\n    Counter& reset() {\n        value = 0;\n        return *this;\n    }\n    int get() const { return value; }\n};\n\nint main() {\n    Counter c(5);\n    c.add(3).add(2);\n    cout << c.get() << endl;\n    c.reset().add(10);\n    cout << c.get() << endl;\n    return 0;\n}",
          output: "10\n10"
        }
      ],
      callout: {
        type: "note",
        title: "This is a pointer, not the object",
        text: "`this` holds an address. `*this` is the object. Method calls use `.` on `*this` and `->` on `this`."
      }
    },
    {
      id: "10.4",
      title: "Composition: Objects Inside Objects",
      body: [
        "**Composition** means a class has members that are objects of another class. A Course holds Student objects. A Playlist holds Song objects. The outer class delegates the details to the inner ones.",
        "Composition is the usual choice when the relationship is \u201chas a\u201d. A course has students; a course is not a student. Inheritance, in Chapter 15, is for \u201cis a\u201d.",
        "The outer class often needs a way to fill the inner ones. `setStudent(int i, const Student& s)` copies a Student into a slot. Passing by const reference avoids a copy at the call site; the assignment inside makes the copy that is needed.",
        "Composition keeps each class small. Course does not know how a Student stores its score; it asks the Student and trusts the answer."
      ],
      code: [
        {
          title: "Listing 10.4 — a course built from students",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Student {\nprivate:\n    string name;\n    int score;\npublic:\n    Student() : name(\"\"), score(0) {}\n    Student(string n, int s) : name(n), score(s) {}\n    string getName() const { return name; }\n    int getScore() const { return score; }\n};\n\nclass Course {\nprivate:\n    string title;\n    Student roster[3];\npublic:\n    Course(string t) : title(t) {}\n    void setStudent(int i, const Student& s) {\n        if (i >= 0 && i < 3) roster[i] = s;\n    }\n    int average() const {\n        int total = 0;\n        for (int i = 0; i < 3; i++) total += roster[i].getScore();\n        return total / 3;\n    }\n    void report() const {\n        cout << title << endl;\n        for (int i = 0; i < 3; i++)\n            cout << roster[i].getName() << \" \" << roster[i].getScore() << endl;\n        cout << \"average \" << average() << endl;\n    }\n};\n\nint main() {\n    Course cs(\"CS101\");\n    cs.setStudent(0, Student(\"Ada\", 90));\n    cs.setStudent(1, Student(\"Grace\", 80));\n    cs.setStudent(2, Student(\"Linus\", 70));\n    cs.report();\n    return 0;\n}",
          output: "CS101\nAda 90\nGrace 80\nLinus 70\naverage 80"
        }
      ],
      callout: {
        type: "tip",
        title: "Fixed size now, flexible later",
        text: "An array of three students is enough for this example. Chapter 12 replaces it with `vector<Student>`, which grows as needed, and the rest of the class barely changes."
      }
    },
    {
      id: "10.5",
      title: "Designing a Class",
      body: [
        "Start with the nouns in the problem: those are candidate classes. Then list the verbs: those are member functions. Then ask what each class must remember.",
        "For a library book: the book has a title, an author, and a state of available or on loan. The verbs are `checkOut`, `giveBack`, and the questions `isAvailable`, `getTitle`.",
        "Write the interface first, as a table, before you write the code. It is much cheaper to delete a line from a table than from a program.",
        "| Member | Kind | Notes |\n| --- | --- | --- |\n| `title` | private data | must never be empty |\n| `available` | private data | starts true |\n| `Book(string t)` | constructor | stores the title |\n| `checkOut()` | public function | fails if already out |\n| `giveBack()` | public function | sets available |\n| `isAvailable()` | public const function | answers a question |",
        "Then ask the hard questions. What happens on a second `checkOut`? What if the title is empty? The answers become guards in the code, and often become problems in the exercises."
      ],
      code: [
        {
          title: "Listing 10.5 — the Book class from the design",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Book {\nprivate:\n    string title;\n    bool available;\npublic:\n    Book(string t) : title(t), available(true) {}\n    string getTitle() const { return title; }\n    bool isAvailable() const { return available; }\n    bool checkOut() {\n        if (!available) return false;\n        available = false;\n        return true;\n    }\n    void giveBack() { available = true; }\n};\n\nint main() {\n    Book b(\"C++ Primer\");\n    cout << b.getTitle() << \" \" << (b.isAvailable() ? \"available\" : \"on loan\") << endl;\n    b.checkOut();\n    cout << b.getTitle() << \" \" << (b.isAvailable() ? \"available\" : \"on loan\") << endl;\n    return 0;\n}",
          output: "C++ Primer available\nC++ Primer on loan"
        }
      ],
      keypoints: [
        "Nouns become classes; verbs become member functions.",
        "Write the member table before the code.",
        "Ask what happens when an operation is repeated or refused."
      ]
    },
    {
      id: "10.6",
      title: "Interface, Implementation, and const Correctness",
      body: [
        "The **interface** of a class is its public part: the constructors and the public member functions, with their parameter and return types. The **implementation** is everything else: private data and the bodies.",
        "C++ lets you put the interface in a header file (`Book.h`) and the implementation in `Book.cpp`. A program that includes the header can compile without seeing the data layout, and a change to the implementation does not force every caller to recompile. In this book, one file is enough, but the split explains why classes are written this way.",
        "`const` is part of the interface, not a detail. `void describe(const Book& b)` accepts any book and promises not to change it. Inside, only const member functions may be called. That promise is checked by the compiler, not by trust.",
        "Prefer `const` parameters, `const` return types where they help, and const member functions for every function that does not write. The compiler then catches the accidental change for you."
      ],
      code: [
        {
          title: "Listing 10.6 — a const reference parameter",
          code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Book {\nprivate:\n    string title;\n    int pages;\npublic:\n    Book(string t, int p) : title(t), pages(p) {}\n    string getTitle() const { return title; }\n    int getPages() const { return pages; }\n};\n\nvoid describe(const Book& b) {\n    cout << b.getTitle() << \" has \" << b.getPages() << \" pages\" << endl;\n}\n\nint main() {\n    Book a(\"C++ Primer\", 976);\n    Book b(\"Effective C++\", 320);\n    describe(a);\n    describe(b);\n    return 0;\n}",
          output: "C++ Primer has 976 pages\nEffective C++ has 320 pages"
        }
      ],
      callout: {
        type: "warning",
        title: "A const reference needs const functions",
        text: "If `getTitle()` were not const, `describe` would not compile, because it holds a const reference. Compiler errors like that are the design correcting you."
      }
    }
  ],
  examples: [
    {
      title: "Moving money between two accounts",
      statement: "Write a function that transfers an amount from one account to another. It must refuse the transfer without changing either balance if the sender does not have enough.",
      approach: [
        "Withdraw first: the withdrawal already checks the balance.",
        "Deposit only if the withdrawal succeeded.",
        "Report success with a `bool` so the caller can print a message."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Account {\nprivate:\n    string owner;\n    double balance;\npublic:\n    Account(string o, double b) : owner(o), balance(b) {}\n    double getBalance() const { return balance; }\n    bool withdraw(double amount) {\n        if (amount <= 0 || amount > balance) return false;\n        balance -= amount;\n        return true;\n    }\n    void deposit(double amount) { if (amount > 0) balance += amount; }\n    void show() const { cout << owner << \" \" << balance << endl; }\n};\n\nbool transfer(Account& from, Account& to, double amount) {\n    if (!from.withdraw(amount)) return false;\n    to.deposit(amount);\n    return true;\n}\n\nint main() {\n    Account a(\"Ada\", 100), b(\"Grace\", 20);\n    if (transfer(a, b, 30)) cout << \"transfer ok\" << endl;\n    if (!transfer(b, a, 1000)) cout << \"transfer refused\" << endl;\n    a.show();\n    b.show();\n    return 0;\n}",
      output: "transfer ok\ntransfer refused\nAda 70\nGrace 50",
      discussion: "The function takes `Account&`, not `const Account&`, because it writes. Taking const references here would make the deposit impossible, and the compiler would say so."
    },
    {
      title: "A grade that explains itself",
      statement: "Write a Grade class that clamps a score to 0..100 and reports the letter grade. Test it with 92, 150, and 55.",
      approach: [
        "Clamp once, in the constructor, so the rest of the class can trust the value.",
        "Express the letter rule in one place, as a chain of ifs.",
        "Print the stored score together with the letter."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nclass Grade {\nprivate:\n    int score;\npublic:\n    Grade(int s) : score(s) {\n        if (score < 0) score = 0;\n        if (score > 100) score = 100;\n    }\n    int getScore() const { return score; }\n    char letter() const {\n        if (score >= 90) return 'A';\n        if (score >= 80) return 'B';\n        if (score >= 70) return 'C';\n        if (score >= 60) return 'D';\n        return 'F';\n    }\n};\n\nint main() {\n    Grade g1(92), g2(150), g3(55);\n    cout << g1.getScore() << \" \" << g1.letter() << endl;\n    cout << g2.getScore() << \" \" << g2.letter() << endl;\n    cout << g3.getScore() << \" \" << g3.letter() << endl;\n    return 0;\n}",
      output: "92 A\n100 A\n55 F",
      discussion: "`g2` prints `100`, not `150`. The object became correct at the moment it was built, and nothing later had to repair it."
    },
    {
      title: "A playlist of songs",
      statement: "Write Song and Playlist classes. A playlist holds up to three songs and reports each title, its length, and the total length.",
      approach: [
        "Give Song a default constructor so Playlist can hold an array of them.",
        "Keep a count of how many songs were really added.",
        "Print from a const member function."
      ],
      code: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Song {\nprivate:\n    string title;\n    int seconds;\npublic:\n    Song() : title(\"\"), seconds(0) {}\n    Song(string t, int s) : title(t), seconds(s) {}\n    string getTitle() const { return title; }\n    int getSeconds() const { return seconds; }\n};\n\nclass Playlist {\nprivate:\n    string name;\n    Song songs[3];\n    int count = 0;\npublic:\n    Playlist(string n) : name(n) {}\n    void add(const Song& s) {\n        if (count < 3) songs[count++] = s;\n    }\n    void report() const {\n        cout << name << endl;\n        int total = 0;\n        for (int i = 0; i < count; i++) {\n            cout << songs[i].getTitle() << \" \" << songs[i].getSeconds() << \"s\" << endl;\n            total += songs[i].getSeconds();\n        }\n        cout << \"total \" << total << \"s\" << endl;\n    }\n};\n\nint main() {\n    Playlist p(\"Focus\");\n    p.add(Song(\"Ambient One\", 180));\n    p.add(Song(\"Quiet Rain\", 240));\n    p.add(Song(\"Slow Piano\", 120));\n    p.report();\n    return 0;\n}",
      output: "Focus\nAmbient One 180s\nQuiet Rain 240s\nSlow Piano 120s\ntotal 540s",
      discussion: "`count` limits the loop, so empty slots are never printed. Without it, the report would show three blank titles from the start."
    }
  ],
  problems: [
    {
      title: "A circle that checks its radius",
      level: 1,
      prompt: "Write a Circle class whose setter ignores a radius of zero or less. Create it with radius 2, try to set -5, and print the radius and area. Then set 3 and print the area.",
      hint: "Reuse the setter from the constructor so the check runs for new objects too.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Circle {\nprivate:\n    double radius;\npublic:\n    Circle(double r) : radius(r > 0 ? r : 1) {}\n    void setRadius(double r) { if (r > 0) radius = r; }\n    double getRadius() const { return radius; }\n    double area() const { return 3.14159 * radius * radius; }\n};\n\nint main() {\n    Circle c(2);\n    c.setRadius(-5);\n    cout << c.getRadius() << \" \" << c.area() << endl;\n    c.setRadius(3);\n    cout << c.area() << endl;\n    return 0;\n}",
      output: "2 12.5664\n28.2743",
      explain: "The refused value changes nothing, so the area stays that of radius 2."
    },
    {
      title: "Rectangle that knows if it is a square",
      level: 1,
      prompt: "Write a Rectangle class with a const `isSquare()` and `area()`. Test a 3 by 3 and a 4 by 2 rectangle, printing the area and whether it is a square.",
      hint: "Compare the two sides with a small tolerance only if you use doubles; here equality is enough.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Rectangle {\nprivate:\n    double width, height;\npublic:\n    Rectangle(double w, double h) : width(w), height(h) {}\n    double area() const { return width * height; }\n    bool isSquare() const { return width == height; }\n};\n\nint main() {\n    Rectangle a(3, 3), b(4, 2);\n    cout << a.area() << \" \" << (a.isSquare() ? \"square\" : \"not square\") << endl;\n    cout << b.area() << \" \" << (b.isSquare() ? \"square\" : \"not square\") << endl;\n    return 0;\n}",
      output: "9 square\n8 not square",
      explain: "`isSquare` only reads, so it is const, and the caller can use it on a const rectangle."
    },
    {
      title: "A wallet that refuses to overspend",
      level: 2,
      prompt: "Write a Wallet class that holds cents and a `spend` function that fails when the amount is not covered. Spend 200 from 500, try to spend 1000, then print the balance.",
      hint: "Return a `bool` from `spend` so the caller can print the outcome.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Wallet {\nprivate:\n    int cents;\npublic:\n    Wallet(int c) : cents(c) {}\n    bool spend(int c) {\n        if (c <= 0 || c > cents) return false;\n        cents -= c;\n        return true;\n    }\n    int getCents() const { return cents; }\n};\n\nint main() {\n    Wallet w(500);\n    if (w.spend(200)) cout << \"spent\" << endl;\n    if (!w.spend(1000)) cout << \"refused\" << endl;\n    cout << w.getCents() << endl;\n    return 0;\n}",
      output: "spent\nrefused\n300",
      explain: "The invariant is `cents >= 0`. The guard on `spend` is what keeps it true."
    },
    {
      title: "A team built from players",
      level: 3,
      prompt: "Write a Player class and a Team class that holds three players. Print each name with its score, then the team average and the top scorer.",
      hint: "Keep a count in Team so an empty slot is never counted.",
      solution: "#include <iostream>\n#include <string>\nusing namespace std;\n\nclass Player {\nprivate:\n    string name;\n    int score;\npublic:\n    Player() : name(\"\"), score(0) {}\n    Player(string n, int s) : name(n), score(s) {}\n    string getName() const { return name; }\n    int getScore() const { return score; }\n};\n\nclass Team {\nprivate:\n    Player players[3];\n    int count = 0;\npublic:\n    void add(const Player& p) { if (count < 3) players[count++] = p; }\n    void report() const {\n        int total = 0;\n        string best = players[0].getName();\n        int top = players[0].getScore();\n        for (int i = 0; i < count; i++) {\n            cout << players[i].getName() << \" \" << players[i].getScore() << endl;\n            total += players[i].getScore();\n            if (players[i].getScore() > top) {\n                top = players[i].getScore();\n                best = players[i].getName();\n            }\n        }\n        cout << \"average \" << total / count << endl;\n        cout << \"top \" << best << endl;\n    }\n};\n\nint main() {\n    Team t;\n    t.add(Player(\"Ada\", 12));\n    t.add(Player(\"Grace\", 20));\n    t.add(Player(\"Ken\", 16));\n    t.report();\n    return 0;\n}",
      output: "Ada 12\nGrace 20\nKen 16\naverage 16\ntop Grace",
      explain: "Composition keeps Player and Team independent: Team never stores a score itself, it asks each Player."
    },
    {
      title: "A date that rolls over",
      level: 3,
      prompt: "Write a Date class with `nextDay()` and `show()`. Start at 2024-2-28, advance twice, and print after each step. Use the leap-year rule in February.",
      hint: "Compute the length of the current month, then roll over to the first of the next month.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Date {\nprivate:\n    int year, month, day;\n    static bool leap(int y) {\n        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;\n    }\n    int daysInMonth() const {\n        if (month == 2) return leap(year) ? 29 : 28;\n        if (month == 4 || month == 6 || month == 9 || month == 11) return 30;\n        return 31;\n    }\npublic:\n    Date(int y, int m, int d) : year(y), month(m), day(d) {}\n    void nextDay() {\n        day++;\n        if (day > daysInMonth()) {\n            day = 1;\n            month++;\n            if (month > 12) {\n                month = 1;\n                year++;\n            }\n        }\n    }\n    void show() const { cout << year << \"-\" << month << \"-\" << day << endl; }\n};\n\nint main() {\n    Date d(2024, 2, 28);\n    d.nextDay();\n    d.show();\n    d.nextDay();\n    d.show();\n    return 0;\n}",
      output: "2024-2-29\n2024-3-1",
      explain: "The private helpers keep two rules in one place. `leap` is static because it needs no object."
    },
    {
      title: "Ticket numbers from a static counter",
      level: 2,
      prompt: "Write a Ticket class that gives each new ticket the next number, starting at 1, and exposes `issuedCount()`. Create three tickets and print the total and the last number.",
      hint: "Increment a static counter in the constructor and use it for `number`.",
      solution: "#include <iostream>\nusing namespace std;\n\nclass Ticket {\nprivate:\n    int number;\n    static int issued;\npublic:\n    Ticket() : number(++issued) {}\n    int getNumber() const { return number; }\n    static int issuedCount() { return issued; }\n};\n\nint Ticket::issued = 0;\n\nint main() {\n    Ticket a, b, c;\n    cout << \"issued \" << Ticket::issuedCount() << endl;\n    cout << \"last \" << c.getNumber() << endl;\n    return 0;\n}",
      output: "issued 3\nlast 3",
      explain: "The counter belongs to the class, so all tickets share it and the numbers stay unique."
    }
  ],
  quiz: [
    {
      q: "Encapsulation mainly helps you",
      options: ["run the program faster", "keep the object's rules true", "save memory", "avoid constructors"],
      answer: 1,
      explain: "Private data can only be changed by code that checks the rules."
    },
    {
      q: "Inside a member function, `this` is",
      options: ["the object itself", "a pointer to the object", "the class name", "a copy of the object"],
      answer: 1,
      explain: "`this` is a pointer; `*this` is the object."
    },
    {
      q: "Why return `*this` by reference from `add`?",
      options: ["to copy the object", "to allow chained calls on the same object", "to make the function const", "to avoid a constructor"],
      answer: 1,
      explain: "A reference keeps the same object, so the next call works on it."
    },
    {
      q: "Composition means",
      options: ["one class inherits another", "a class has members of another class", "two classes share a static member", "a class has only static functions"],
      answer: 1,
      explain: "It is the \u201chas a\u201d relationship: a course has students."
    },
    {
      q: "Which parameter type is best for a read-only object?",
      options: ["`Book b`", "`Book& b`", "`const Book& b`", "`Book* b`"],
      answer: 2,
      explain: "No copy is made and the function cannot modify the object."
    },
    {
      q: "Putting a class interface in a header file mainly",
      options: ["makes the program run faster", "lets callers compile without the implementation", "removes the need for `const`", "makes members public"],
      answer: 1,
      explain: "Callers include the header; the implementation can change behind it."
    }
  ]
});

window.CURRICULUM.add({
  id: 11,
  part: 2,
  title: "Pointers and Dynamic Memory Management",
  subtitle: "Addresses, dereferencing, and the heap: how C++ stores what it cannot size at compile time.",
  objectives: [
    "Explain what a pointer holds and use `&` and `*` correctly.",
    "Use `nullptr` and check a pointer before dereferencing it.",
    "Walk an array with pointer arithmetic and pass pointers to functions.",
    "Allocate with `new`, free with `delete` and `delete[]`, and avoid leaks and dangling pointers.",
    "Prefer `std::unique_ptr` for a block of heap memory."
  ],
  sections: [
    {
      id: "11.1",
      title: "Addresses and Pointers",
      body: [
        "Every variable lives at an **address** in memory. The address-of operator `&` gives that address: `&value`. A **pointer** is a variable that stores an address: `int *p = &value;`.",
        "The type of the pointer matters. `int*` promises that the address points at an `int`. The compiler uses that promise to know how many bytes to read and how far to step.",
        "`*p` **dereferences** the pointer: it gives the value at the address. `p` and `*p` are different kinds of thing — one is an address, the other is the `int` stored there.",
        "Printing an address is allowed in C++ but useless in a book: the number changes on every run. Print values, or print whether two pointers are equal, as the listing does."
      ],
      code: [
        {
          title: "Listing 11.1 — a pointer to a local variable",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int value = 42;\n    int *p = &value;\n\n    cout << \"value \" << value << endl;\n    cout << \"same value \" << *p << endl;\n    cout << \"same address \" << (p == &value) << endl;\n    return 0;\n}",
          output: "value 42\nsame value 42\nsame address 1"
        }
      ],
      callout: {
        type: "key",
        title: "A pointer is a kind of alias",
        text: "`*p` and `value` name the same memory. Writing through either one changes the other, which is exactly why pointers are useful and dangerous."
      },
      keypoints: [
        "`&x` gives the address of `x`.",
        "`*p` gives the value stored at the address in `p`.",
        "The pointer type tells the compiler how to read that memory."
      ]
    },
    {
      id: "11.2",
      title: "Dereferencing, nullptr, and Passing Pointers",
      body: [
        "A pointer that points at nothing should be set to `nullptr`. Dereferencing `nullptr` is undefined behaviour, so check it first: `if (p != nullptr) *p = ...`.",
        "Passing a pointer to a function lets the function change the caller's variable. `void bump(int *p)` receives a copy of the address, but the address still points at the caller's `int`.",
        "This is how C code returns more than one result, and how every output parameter in old libraries works. Modern C++ prefers a reference, `void bump(int& x)`, which cannot be null. Learn the pointer form because the standard library and C code are full of it.",
        "The rule for a parameter: use `const T*` when the function reads, `T*` when it may write, and a reference when the argument must exist."
      ],
      code: [
        {
          title: "Listing 11.2 — changing a value through a pointer",
          code: "#include <iostream>\nusing namespace std;\n\nvoid bump(int *p) {\n    if (p != nullptr) *p = *p + 1;\n}\n\nint main() {\n    int a = 5;\n    bump(&a);\n    bump(nullptr);\n    cout << a << endl;\n\n    int *empty = nullptr;\n    cout << (empty == nullptr) << endl;\n    return 0;\n}",
          output: "6\n1"
        }
      ],
      walkthrough: {
        title: "A pointer parameter reaches the caller's variable",
        code: "#include <iostream>\nusing namespace std;\n\nvoid bump(int *p) {\n    *p = *p + 1;\n}\n\nint main() {\n    int a = 5;\n    bump(&a);\n    cout << a << endl;\n    return 0;\n}",
        steps: [
          { line: 9, vars: { a: "5" }, note: "A local `int` named `a` exists on the stack." },
          { line: 10, vars: { a: "5", "p": "address of a" }, note: "`&a` is passed. Inside the call, `p` holds that address." },
          { line: 5, vars: { a: "6", "p": "address of a" }, note: "`*p` reads 5 and writes 6 into the same memory as `a`." },
          { line: 11, vars: { a: "6" }, note: "The function has returned; `a` keeps the new value because the memory never moved." }
        ]
      },
      callout: {
        type: "warning",
        title: "Never dereference a pointer you have not checked",
        text: "A null pointer or a pointer to freed memory gives a crash, or worse, a wrong answer that appears only on the reader's machine."
      }
    },
    {
      id: "11.3",
      title: "Pointers and Arrays",
      body: [
        "An array name, used as a value, converts to the address of its first element. So `int *p = nums;` and `int *p = &nums[0];` do the same thing.",
        "Pointer arithmetic is scaled by the type. `p + 1` moves one `int` forward, not one byte. `*(p + i)` is `p[i]`, and the compiler produces the same code for both.",
        "`nums + 5 - nums` is 5: the difference of two pointers counts elements, not bytes. This is how a loop can walk an array with `while (p < nums + 5)`.",
        "An array does not know its own length. Every function that takes a pointer must also take a count, or the caller must promise a sentinel value."
      ],
      code: [
        {
          title: "Listing 11.3 — walking an array with a pointer",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int nums[5] = {10, 20, 30, 40, 50};\n    int *p = nums;\n\n    cout << *p << \" \" << *(p + 2) << endl;\n    cout << nums[3] << \" \" << p[3] << endl;\n\n    p += 4;\n    cout << *p << endl;\n    cout << (nums + 5 - nums) << endl;\n    return 0;\n}",
          output: "10 30\n40 40\n50\n5"
        }
      ],
      callout: {
        type: "note",
        title: "The index has no bounds check",
        text: "`nums[7]` compiles. It reads whatever happens to sit after the array. There is no error message; there is only a wrong value, later, somewhere else."
      }
    },
    {
      id: "11.4",
      title: "Passing Arrays and Const Pointers",
      body: [
        "A function cannot receive an array by value. `void fill(int a[], int n)` and `void fill(int *a, int n)` mean the same thing: a pointer plus a length.",
        "Use `const int *a` for a read-only array parameter. The pointer may be reassigned inside the function, but `a[i]` cannot be written. That is the compiler's promise that a reading function will not change your data.",
        "A **const pointer**, `int *const p = &x;`, is a different thing: the address is fixed, but the value can change. Read the declaration from right to left: `int *const p` is a const pointer to int; `const int *p` is a pointer to const int.",
        "This distinction matters when you write a function that should not modify the caller's array but does need to walk a second pointer through it."
      ],
      code: [
        {
          title: "Listing 11.4 — fill and sum an array through pointers",
          code: "#include <iostream>\nusing namespace std;\n\nvoid fill(int *a, int n, int start) {\n    for (int i = 0; i < n; i++) a[i] = start + i;\n}\n\nint sum(const int *a, int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) total += a[i];\n    return total;\n}\n\nint main() {\n    int data[4];\n    fill(data, 4, 5);\n    cout << sum(data, 4) << endl;\n    return 0;\n}",
          output: "26"
        }
      ],
      callout: {
        type: "tip",
        title: "Fix the size when you can",
        text: "`template <size_t N> int sum(const int (&a)[N])` keeps the length in the type. Templates do not arrive until Chapter 12, but this is the reason they exist."
      }
    },
    {
      id: "11.5",
      title: "new, delete, and Dynamic Arrays",
      body: [
        "A local array needs a size known at compile time. When the size comes from the user, allocate on the **heap**: `int *scores = new int[n];`. The block stays alive until you free it.",
        "Free it with `delete[] scores;`. Use `delete[]` for a block created with `new[]` and `delete` for a single object. Mixing them is undefined behaviour.",
        "`new int[n]()` value-initialises the block to zero; `new int[n]` leaves the values undetermined. After freeing, set the pointer to `nullptr` so a later check can see that it points at nothing.",
        "The heap is not free. Every `new` must have exactly one matching `delete`. A program that allocates in a loop and never frees will grow until the system refuses more memory."
      ],
      code: [
        {
          title: "Listing 11.5 — allocate, use, free",
          code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    int *scores = new int[n]();\n    for (int i = 0; i < n; i++) scores[i] = (i + 1) * 10;\n\n    int total = 0;\n    for (int i = 0; i < n; i++) total += scores[i];\n    cout << \"total \" << total << endl;\n\n    delete[] scores;\n    scores = nullptr;\n    cout << (scores == nullptr) << endl;\n    return 0;\n}",
          output: "total 150\n1"
        }
      ],
      walkthrough: {
        title: "One object on the heap",
        code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int *p = new int(3);\n    *p = *p * 2;\n    cout << *p << endl;\n    delete p;\n    return 0;\n}",
        steps: [
          { line: 5, vars: { "p": "heap address", "*p": "3" }, note: "`new int(3)` reserves one int on the heap and sets it to 3." },
          { line: 6, vars: { "*p": "6" }, note: "The value at the heap address is doubled." },
          { line: 7, vars: { "*p": "6" }, note: "The program prints 6." },
          { line: 8, vars: { "*p": "freed" }, note: "`delete p` returns the memory. After this the pointer is dangling, so it must not be used again." }
        ]
      },
      callout: {
        type: "warning",
        title: "Two deletes of one pointer is a crash",
        text: "`delete p; delete p;` corrupts the heap allocator. Free once, then set the pointer to `nullptr`; deleting `nullptr` is safe and does nothing."
      }
    },
    {
      id: "11.6",
      title: "Memory Errors and Smart Pointers",
      body: [
        "Four mistakes account for most heap bugs.",
        "- **Memory leak**: `new` without `delete`, especially on an early `return` or inside a loop.",
        "- **Dangling pointer**: using a pointer after `delete`, or returning the address of a local variable.",
        "- **Double delete**: freeing the same block twice.",
        "- **Out-of-bounds write**: writing past the end of the block and corrupting the allocator's own bookkeeping.",
        "C++11 added **smart pointers** that own the memory and free it in their destructor. `unique_ptr<int> p(new int(7));` frees the int when `p` goes out of scope, even if the function returns early or an exception is thrown. `unique_ptr<int[]> block(new int[3]);` uses `delete[]` automatically.",
        "Use `unique_ptr` by default for heap data you own. It cannot be copied, only moved, which expresses \u201cexactly one owner\u201d. Shared ownership uses `shared_ptr`, at a small cost.",
        "Raw pointers are still right for observing: a function that reads an array should take `const int*` or a reference, and should never own the block."
      ],
      code: [
        {
          title: "Listing 11.6 — the same block, owned by unique_ptr",
          code: "#include <iostream>\n#include <memory>\nusing namespace std;\n\nint main() {\n    unique_ptr<int> p(new int(7));\n    cout << *p << endl;\n\n    unique_ptr<int[]> block(new int[3]{1, 2, 3});\n    cout << block[0] + block[2] << endl;\n    return 0;\n}",
          output: "7\n4"
        }
      ],
      callout: {
        type: "key",
        title: "Ownership is the real question",
        text: "Before writing `*p`, decide who owns the memory: the function, the object, or a smart pointer. A program with a clear owner has no leaks and no double frees."
      },
      keypoints: [
        "Every `new` needs exactly one `delete`; every `new[]` needs `delete[]`.",
        "Set a pointer to `nullptr` after freeing it.",
        "Use `unique_ptr` for owned heap memory; keep raw pointers for observing."
      ]
    }
  ],
  examples: [
    {
      title: "Swap two values through pointers",
      statement: "Write a function that exchanges the values of two integers. Print the pair before and after.",
      approach: [
        "Take two `int*` parameters.",
        "Copy one value to a temporary before overwriting it.",
        "Pass the addresses with `&`."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nvoid swapValues(int *a, int *b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint main() {\n    int x = 3, y = 7;\n    cout << x << \" \" << y << endl;\n    swapValues(&x, &y);\n    cout << x << \" \" << y << endl;\n    return 0;\n}",
      output: "3 7\n7 3",
      discussion: "Without the temporary, the first assignment would destroy the value needed by the second. The standard library has `std::swap`, which does this for you."
    },
    {
      title: "Average of a dynamic array",
      statement: "Ask how many scores there are, allocate exactly that many, read them, print the integer average, then free the block.",
      approach: [
        "Read `n` first; the size is known only at run time.",
        "Allocate with `new int[n]`.",
        "Free with `delete[]` before `main` returns."
      ],
      code: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 0;\n    cout << \"How many scores?\" << endl;\n    cin >> n;\n    if (n <= 0) {\n        cout << \"nothing to do\" << endl;\n        return 0;\n    }\n\n    int *scores = new int[n];\n    int total = 0;\n    for (int i = 0; i < n; i++) {\n        cin >> scores[i];\n        total += scores[i];\n    }\n    cout << \"average \" << total / n << endl;\n\n    delete[] scores;\n    scores = nullptr;\n    return 0;\n}",
      stdin: "3\n80 90 70",
      output: "How many scores?\naverage 80",
      discussion: "The early return for `n <= 0` happens before the allocation, so there is nothing to free on that path. Order the code so every exit is correct."
    },
    {
      title: "Largest value with unique_ptr",
      statement: "Store four numbers in a heap array owned by `unique_ptr` and print the largest. Do not write `delete`.",
      approach: [
        "Use `unique_ptr<int[]>` with a brace-initialised array.",
        "Index it like an ordinary array.",
        "Let the destructor free the block."
      ],
      code: "#include <iostream>\n#include <memory>\nusing namespace std;\n\nint main() {\n    int n = 4;\n    unique_ptr<int[]> data(new int[n]{4, 9, 2, 7});\n    int best = data[0];\n    for (int i = 1; i < n; i++) {\n        if (data[i] > best) best = data[i];\n    }\n    cout << \"max \" << best << endl;\n    return 0;\n}",
      output: "max 9",
      discussion: "The block is freed when `data` leaves `main`, whether the function ends normally or by an exception. That guarantee is the reason to prefer a smart pointer."
    }
  ],
  problems: [
    {
      title: "Double every element",
      level: 1,
      prompt: "Write `void twice(int *p, int n)` that doubles each of `n` values. Call it on `{1, 2, 3, 4}` and print the result on one line.",
      hint: "Index the pointer inside the loop: `p[i] *= 2;`.",
      solution: "#include <iostream>\nusing namespace std;\n\nvoid twice(int *p, int n) {\n    for (int i = 0; i < n; i++) p[i] *= 2;\n}\n\nint main() {\n    int a[4] = {1, 2, 3, 4};\n    twice(a, 4);\n    for (int i = 0; i < 4; i++) cout << a[i] << (i == 3 ? \"\" : \" \");\n    cout << endl;\n    return 0;\n}",
      output: "2 4 6 8",
      explain: "The array name becomes the address of the first element, so `twice` writes into the caller's array."
    },
    {
      title: "Squares on the heap",
      level: 1,
      prompt: "Allocate an array of five ints with `new`, fill it with the squares 0, 1, 4, 9, 16, print them on one line, and free the block.",
      hint: "Remember `delete[]`, not `delete`.",
      solution: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int n = 5;\n    int *sq = new int[n];\n    for (int i = 0; i < n; i++) sq[i] = i * i;\n    for (int i = 0; i < n; i++) cout << sq[i] << (i == n - 1 ? \"\" : \" \");\n    cout << endl;\n    delete[] sq;\n    sq = nullptr;\n    return 0;\n}",
      output: "0 1 4 9 16",
      explain: "`new[]` and `delete[]` are a pair. Freeing with plain `delete` is undefined behaviour."
    },
    {
      title: "Count the negatives",
      level: 2,
      prompt: "Write `int countNegative(const int *a, int n)` and call it on `{-3, 5, -1, 0, -7}`. Print `negatives` and the count.",
      hint: "The const pointer prevents the function from changing the caller's array.",
      solution: "#include <iostream>\nusing namespace std;\n\nint countNegative(const int *a, int n) {\n    int count = 0;\n    for (int i = 0; i < n; i++) {\n        if (a[i] < 0) count++;\n    }\n    return count;\n}\n\nint main() {\n    int v[5] = {-3, 5, -1, 0, -7};\n    cout << \"negatives \" << countNegative(v, 5) << endl;\n    return 0;\n}",
      output: "negatives 3",
      explain: "A const parameter documents that the function only reads, and the compiler enforces it."
    },
    {
      title: "Reverse in place with pointers",
      level: 2,
      prompt: "Write `void reverse(int *a, int n)` that swaps from both ends inward. Reverse `{1, 2, 3, 4, 5}` and print the result.",
      hint: "Use a left pointer and a right pointer; stop when they meet.",
      solution: "#include <iostream>\nusing namespace std;\n\nvoid reverse(int *a, int n) {\n    int *left = a;\n    int *right = a + n - 1;\n    while (left < right) {\n        int temp = *left;\n        *left = *right;\n        *right = temp;\n        left++;\n        right--;\n    }\n}\n\nint main() {\n    int nums[5] = {1, 2, 3, 4, 5};\n    reverse(nums, 5);\n    for (int i = 0; i < 5; i++) cout << nums[i] << (i == 4 ? \"\" : \" \");\n    cout << endl;\n    return 0;\n}",
      output: "5 4 3 2 1",
      explain: "The two pointers move toward each other, so each element is visited once and the loop stops in the middle."
    },
    {
      title: "Running sums returned from a function",
      level: 3,
      prompt: "Write `int *runningSums(const int *a, int n)` that returns a new heap array of running totals. Call it on `{3, 1, 4}`, print the three values, then free the result in `main`.",
      hint: "The caller owns the returned block, so the function must document that and `main` must delete it.",
      solution: "#include <iostream>\nusing namespace std;\n\nint *runningSums(const int *a, int n) {\n    int *out = new int[n];\n    int total = 0;\n    for (int i = 0; i < n; i++) {\n        total += a[i];\n        out[i] = total;\n    }\n    return out;\n}\n\nint main() {\n    int data[3] = {3, 1, 4};\n    int *sums = runningSums(data, 3);\n    for (int i = 0; i < 3; i++) cout << sums[i] << (i == 2 ? \"\" : \" \");\n    cout << endl;\n    delete[] sums;\n    sums = nullptr;\n    return 0;\n}",
      output: "3 4 8",
      explain: "Returning a heap block is legal because the memory outlives the function. Returning a local array would leave a dangling pointer."
    },
    {
      title: "The same squares, with unique_ptr",
      level: 2,
      prompt: "Fill a `unique_ptr<int[]>` of four elements with 0, 1, 4, 9 and print them. Write no `delete` and no `new[]` outside the smart pointer.",
      hint: "`unique_ptr<int[]> sq(new int[4]);` then index it.",
      solution: "#include <iostream>\n#include <memory>\nusing namespace std;\n\nint main() {\n    unique_ptr<int[]> squares(new int[4]);\n    for (int i = 0; i < 4; i++) squares[i] = i * i;\n    for (int i = 0; i < 4; i++) cout << squares[i] << (i == 3 ? \"\" : \" \");\n    cout << endl;\n    return 0;\n}",
      output: "0 1 4 9",
      explain: "The smart pointer owns the block and calls `delete[]` itself. The code is shorter and cannot leak on an early return."
    }
  ],
  quiz: [
    {
      q: "If `int x = 5;`, what does `&x` give?",
      options: ["The value 5", "The address of x", "A copy of x", "Nothing; it is invalid"],
      answer: 1,
      explain: "`&` is the address-of operator."
    },
    {
      q: "`*p` means",
      options: ["the address in p", "the value stored at the address in p", "p multiplied by something", "a new pointer"],
      answer: 1,
      explain: "`*` dereferences: it follows the address and reads the value."
    },
    {
      q: "Which pair is correct?",
      options: ["`new int` with `delete[]`", "`new int[5]` with `delete`", "`new int[5]` with `delete[]`", "`new int` with `free`"],
      answer: 2,
      explain: "Array allocation and array deletion must match."
    },
    {
      q: "A memory leak happens when",
      options: ["a pointer is set to nullptr", "allocated memory is never freed", "an array is indexed out of bounds", "two pointers hold one address"],
      answer: 1,
      explain: "The block stays reserved with no pointer left to free it."
    },
    {
      q: "What is `nullptr` for?",
      options: ["an empty string", "a pointer that points at nothing", "a zero-length array", "the first element of an array"],
      answer: 1,
      explain: "It is the typed null pointer value; check for it before dereferencing."
    },
    {
      q: "`unique_ptr` is preferred because",
      options: ["it is faster than a raw pointer", "it frees its memory automatically", "it allows many owners", "it works without includes"],
      answer: 1,
      explain: "Its destructor frees the block, so early returns and exceptions cannot leak."
    }
  ]
});
