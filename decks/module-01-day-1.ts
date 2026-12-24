import type { Deck, Slide } from "../src/types.ts";
import { bootcampOutlineSlides } from "./bootcamp-outline.ts";

export const deck: Deck = {
  title: "Module 1 · Day 1: Python Core, Functions, Files & OOP",
  brand: "NED AI Bootcamp",
  footer: "Module 1 · Day 1 (Saturday) · Classes 1 to 3",
  parts: [
    { id: "kickoff", title: "Kickoff" },
    { id: "class-1", title: "Class 1" },
    { id: "class-2", title: "Class 2" },
    { id: "class-3", title: "Class 3" },
  ],
  overview: "schedule",
  outline: "bootcamp-outline",
};

export const slides: Slide[] = [
  {
    id: "cover",
    part: "kickoff",
    layout: "cover",
    eyebrow: "PSEB / NED University · AI Engineering Bootcamp",
    title: "Python Core, Functions, Files & OOP",
    subtitle: "Module 1, Day 1 (Saturday): Classes 1 to 3 covering Python basics, control flow, files, OOP, and venv.",
    kicker: "09:00 AM to 5:00 PM · Classes 1, 2 & 3 · ~40% live coding · ~60% hands-on labs",
    motto: "input -> process -> output -> persist",
    notes:
      "Say: Welcome to Module 1 Day 1. Confirm everyone has cloned the repo and opened `week1/` in VS Code.\n" +
      "TS/C# mental model: Python scripts run top-to-bottom with `python file.py`, like top-level TS/C# without a build step.\n" +
      "Next/Demo/Lab: Advance to `bootcamp-outline` for the 13-module bootcamp agenda, then `ai103-orientation`.",
  },

  {
    id: "code-repository",
    part: "kickoff",
    layout: "workshop",
    eyebrow: "Course materials",
    title: "Open the bootcamp code repository",
    question: "Open the code repository in your browser, then keep the relevant lesson folder open in VS Code as we work.",
    panelHtml: '<div style="max-width:680px"><a href="https://github.com/ZafarAli110/ned-ai-bootcamp" target="_blank" rel="noopener" style="display:block;padding:18px;border:1px solid var(--rule);border-radius:8px;color:var(--cyan2)">NED AI Bootcamp · Code repository ↗</a></div>',
    conclusion: "Use the code repository for lesson scripts, datasets and exercises. The slides are already open here.",
    notes: "Give students the single code-repository link. Do not direct them to the slides source repository.",
  },
  ...bootcampOutlineSlides,
  {
    id: "ai103-orientation",
    part: "kickoff",
    layout: "explain",
    eyebrow: "Kickoff",
    title: "Bootcamp goal and weekend domain",
    definition: "Module 1 builds the Python, testing, API, and Git habits that later AI agent modules depend on.",
    points: [
      {
        label: "13-module goal",
        text: "Build production AI apps and prepare for Microsoft Azure AI-103.",
        example: "Modules 5 to 10 assume fluent Python and debugging.",
      },
      {
        label: "Saturday build",
        text: "Progress straight down `01_` to `13_`: estimator, CLI tracker, then JSON/CSV + OOP.",
        example: "`01_variables_and_types.py`, `10_ticket_tracker_combined.py`, `13_oop_and_persistence.py`",
      },
      {
        label: "Sunday build",
        text: "Test with `pytest`, ship a FastAPI + SQLite API, add Streamlit UI, and complete the sprint.",
        example: "One domain across all five classes.",
      },
    ],
    takeaway: "Every exercise today grows the exact Ticket Tracker you will ship on Sunday.",
    notes:
      "Say: Keeping one Ticket Tracker domain all weekend avoids relearning business rules every two hours.\n" +
      "TS/C# mental model: Same progression as evolving a script into a layered Node/ASP.NET service: script, CLI, classes, then REST API and SQLite.\n" +
      "Next/Demo/Lab: Next slide walks through today's Saturday timetable (`schedule`).",
  },
  {
    id: "schedule",
    part: "kickoff",
    layout: "table",
    eyebrow: "Kickoff",
    title: "Saturday schedule",
    definition: "Alternating short demos and hands-on labs for Classes 1 to 3 from 09:00 to 17:00.",
    columns: ["Time", "Block", "Focus"],
    rows: [
      ["09:00 - 09:30", "Kickoff & Setup", "AI-103 roadmap, Python, VS Code, Git check"],
      ["09:30 - 11:30", "**Class 1**", "Types, strings, operators, CLI input (`01` to `04`), Lab 1"],
      ["11:30 - 13:00", "**Class 2**", "Booleans, loops, collections, functions, modules (`05` to `10`)"],
      ["13:00 - 14:00", "Lunch & Prayer", "Midday break (short breaks at 11:15 and 15:45)"],
      ["14:00 - 16:15", "**Class 2 Lab & Class 3**", "Lab 2 CLI tracker, `pathlib`, JSON/CSV, `try/except`, OOP, `venv`"],
      ["16:15 - 17:00", "**Class 3 Lab 3**", "`day1/13_oop_and_persistence.py` & `day1/lab3_persistent_store.md`"],
    ],
    takeaway: "Ask questions early during live coding so each lab starts cleanly.",
    notes:
      "Say: Point out the short breaks at 11:15 and 15:45, plus lunch from 13:00 to 14:00. Today covers Classes 1, 2, and 3.\n" +
      "TS/C# mental model: 40% live coding and 60% hands-on labs, paced like paired coding katas.\n" +
      "Next/Demo/Lab: Next slide checks terminal tools and working directory before Class 1.",
  },
  {
    id: "setup-check",
    part: "kickoff",
    layout: "code",
    lang: "shell",
    eyebrow: "Kickoff",
    title: "Terminal, tools, and working directory",
    window: "terminal",
    code: [
      "python --version   # Expect 3.10+ (try python3 on Mac/Linux)",
      "git --version      # Expect git 2.x",
      "code --version     # Confirms VS Code CLI is on PATH",
      "",
      "pwd                # Confirm you are inside week1/",
      "cd path/to/week1",
      "python day1/01_variables_and_types.py",
    ],
    callout: "Stay inside `week1/` so relative paths resolve cleanly. Raise a hand if any check fails.",
    notes:
      "Say: Give the room 3 minutes to run all four checks while TAs help anyone missing PATH entries.\n" +
      "TS/C# mental model: Python resolves relative paths from `pwd` like `node` or `dotnet run`, so stay inside `week1/`.\n" +
      "Next/Demo/Lab: Smoke test `day1/01_variables_and_types.py` before starting Class 1.",
  },
  {
    id: "class1-section",
    part: "class-1",
    layout: "section",
    eyebrow: "Class 1 · 09:30 to 11:30",
    title: "Plain Python basics",
    subtitle: "Variables, core data types, string formatting, operators, tracebacks, and beginner CLI input.",
    notes:
      "Say: We start with 100% plain Python without type annotations or heavy syntax, walking straight through `01_` to `04_`.\n" +
      "TS/C# mental model: Python uses 4-space indentation instead of `{ }` and binds names dynamically without `const` or `let`.\n" +
      "Next/Demo/Lab: Start with a big-picture map of Python's six core building blocks.",
  },
  {
    id: "python-building-blocks",
    part: "class-1",
    layout: "table",
    eyebrow: "Class 1 · Core",
    title: "Python's six core building blocks",
    definition: "Every Python script combines these six plain pieces before adding external packages or type hints.",
    columns: ["Building block", "Role", "Plain example"],
    rows: [
      ["**Variables**", "Name a value in memory", "`hours = 3`"],
      ["**Data types**", "Text, numbers, booleans, empty", "`\"api\"`, `3`, `2.5`, `True`, `None`"],
      ["**Strings & methods**", "Format and clean text", "`f\"{total:,.2f}\"`, `.strip()`"],
      ["**Functions & methods**", "Reusable actions on data", "`def total():`, `items.append(x)`"],
      ["**Collections**", "Group many values together", "`list`, `tuple`, `dict`, `set`"],
      ["**Classes**", "Bundle data and methods", "`class Ticket:` (Class 3)"],
    ],
    takeaway: "Learn plain primitives first; collections, functions, classes, and type hints layer on top.",
    notes:
      "Say: Show beginners the complete map upfront so each slide fits into a clear mental box.\n" +
      "TS/C# mental model: Same six primitives as JS/TS or C#, with indentation replacing braces and no type annotations needed yet.\n" +
      "Next/Demo/Lab: Next slide opens `day1/01_variables_and_types.py`.",
  },
  {
    id: "core-data-types",
    part: "class-1",
    layout: "code",
    lang: "python",
    eyebrow: "Class 1 · Core",
    title: "Variables and core data types",
    window: "day1/01_variables_and_types.py",
    code: [
      "student_name = \"Ayesha\"     # str: text",
      "ticket_id = 101             # int: whole number",
      "hours = 3.5                 # float: decimal number",
      "is_urgent = True            # bool: True or False",
      "assigned_to = None          # NoneType: empty value",
      "",
      "print(type(student_name))   # <class 'str'>",
      "print(type(ticket_id))      # <class 'int'>",
      "print(type(hours))          # <class 'float'>",
      "print(type(assigned_to))    # <class 'NoneType'>",
    ],
    callout: "Bind names in `snake_case`. Python also has `complex` (`3 + 4j`, scientific/signal math) and `bytes` (`b\"hello\"`, files and images).",
    notes:
      "Say: Point out capitalized `True`, `False`, `None`, `snake_case`, and mention `complex` (`3 + 4j`) and `bytes` (`b\"hello\"`) shown at the bottom of `01_variables_and_types.py`.\n" +
      "TS/C# mental model: `None` is `null` (no separate `undefined`); `int` and `float` split JS `number` like C# `int` and `double`.\n" +
      "Next/Demo/Lab: Next slide shows type conversions in `day1/01_variables_and_types.py`.",
  },
  {
    id: "type-conversion",
    part: "class-1",
    layout: "code",
    lang: "python",
    eyebrow: "Class 1 · Core",
    title: "Type conversions (`float`, `int`, `str`, `bool`)",
    window: "day1/01_variables_and_types.py",
    code: [
      "raw_hours = \"4.5\"                 # text, not a number",
      "raw_priority = \"2\"",
      "",
      "parsed_hours = float(raw_hours)   # \"4.5\" -> 4.5",
      "parsed_priority = int(raw_priority)",
      "priority_text = str(parsed_priority)",
      "has_name = bool(\"Ayesha\")         # True (\"\" is False)",
    ],
    callout: "Python never silently turns strings into numbers for math. Convert explicitly with `int()` or `float()`. Watch out: `int(\"4.5\")` raises `ValueError`, so parse decimals with `float()` first.",
    notes:
      "Say: Stress that `input()` always returns text; multiplying a `str` by a float fails unless converted.\n" +
      "TS/C# mental model: Unlike JS `\"4\" * 2`, Python never silently coerces strings to numbers; `float(s)` acts like C# `double.Parse(s)`.\n" +
      "Next/Demo/Lab: Run `day1/01_variables_and_types.py`, then move to `day1/02_strings_and_methods.py`.",
  },
  {
    id: "strings-and-methods",
    part: "class-1",
    layout: "code",
    lang: "python",
    eyebrow: "Class 1 · Strings",
    title: "String formatting and everyday methods",
    window: "day1/02_strings_and_methods.py",
    code: [
      "raw_title = \"   fix Login Timeout   \"",
      "clean = raw_title.strip()              # remove outer spaces",
      "fixed = clean.replace(\"Login\", \"Auth\")",
      "words = clean.split()                  # list of words",
      "",
      "hours = 3.5",
      "total = hours * 2500.0 * 1.15",
      "print(f\"Ticket: {fixed} ({clean.upper()})\")",
      "print(f\"Hours: {hours:.1f} | Total: PKR {total:,.2f}\")",
    ],
    callout: "Prefix a string with `f` to embed values inside `{...}`, using `:.1f` or `:,.2f` to format numbers. String methods return a new string and leave the original unchanged.",
    notes:
      "Say: Walk through `.strip()`, `.lower()`, `.upper()`, `.replace()`, `.split()`, then show `f\"...\"` formatting for hours and currency.\n" +
      "TS/C# mental model: Python strings are immutable like JS/C#, `.strip()` equals `.trim()`, and `f\"{total:,.2f}\"` combines template literals with C# `N2`.\n" +
      "Next/Demo/Lab: Next slide decodes `{value:spec}` (`:.1f`, `:,.0f`, `:,.2f`) from `day1/02_strings_and_methods.py`.",
  },
  {
    id: "string-formatting",
    part: "class-1",
    layout: "table",
    eyebrow: "Class 1 · Strings",
    title: "Decoding f-string format specifiers",
    definition: "Inside `{value:spec}`, everything before `:` is your variable or math; everything after `:` controls display.",
    bigTable: true,
    columns: ["Code", "Output (`x = 10062.5`)", "What the spec means"],
    rows: [
      ["`f\"{x}\"`", "`10062.5`", "Plain value with no extra formatting"],
      ["`f\"{3.56:.1f}\"`", "`3.6`", "`f` = fixed decimal, `.1` = rounds to 1 decimal place"],
      ["`f\"{x:.2f}\"`", "`10062.50`", "Fixed decimal padded to 2 decimal places"],
      ["`f\"{x:,.0f}\"`", "`10,062`", "`,` = thousand commas, `.0f` = 0 decimals"],
      ["`f\"{x:,.2f}\"`", "`10,062.50`", "Thousand commas + 2 decimals (currency)"],
    ],
    takeaway: "Read `:,.2f` left to right: colon starts format, comma adds thousands, `.2f` fixes two decimals.",
    notes:
      "Say: Break down `:,.2f` piece by piece so nobody memorizes magic symbols: `:` starts format, `,` adds commas, `.2f` means 2 fixed decimals.\n" +
      "TS/C# mental model: Exact cousin of C# `$\"{x:N2}\"` (`:F1`, `:N0`, `:N2`) and JS `x.toFixed(2)` / `x.toLocaleString()`.\n" +
      "Next/Demo/Lab: Run `day1/02_strings_and_methods.py` live, then open `day1/03_operators_and_tracebacks.py`.",
  },
  {
    id: "operators",
    part: "class-1",
    layout: "code",
    lang: "python",
    eyebrow: "Class 1 · Operators",
    title: "Math, comparison, and logical operators",
    window: "day1/03_operators_and_tracebacks.py",
    code: [
      "price = 500",
      "qty = 3",
      "total = (price * qty) + 100          # 3 items + 100 delivery",
      "exact = 10 / 3                       # 3.333... (always float)",
      "whole = 10 // 3                      # 3 (floor division)",
      "rem = 10 % 3                         # 1 (modulo)",
      "status = \"open\"                      # = assigns a value",
      "is_open = status == \"open\"           # == compares two values",
      "is_blocked = False",
      "is_ready = is_open and total >= 1000 and not is_blocked",
    ],
    callout: "`/` always returns a `float` (even `10 / 2` is `5.0`), while `//` drops the decimal (floor division). Also watch `=` (assign) vs `==` (compare).",
    notes:
      "Say: Contrast `/` (always float) vs `//` (integer floor division), `=` vs `==`, and English keywords `and`, `or`, `not`.\n" +
      "TS/C# mental model: `and`, `or`, `not` replace `&&`, `||`, `!`; `/` returns float like JS, while `//` matches C# integer division.\n" +
      "Next/Demo/Lab: Next slide reads tracebacks from `day1/03_operators_and_tracebacks.py`.",
  },
  {
    id: "reading-tracebacks",
    part: "class-1",
    layout: "code",
    eyebrow: "Class 1 · Debugging",
    title: "Read tracebacks from bottom to top",
    window: "day1/03_operators_and_tracebacks.py",
    code: [
      "Traceback (most recent call last):",
      "  File \"day1/03_operators_and_tracebacks.py\", line 38, in <module>",
      "    bad_hours = float(\"three\")",
      "ValueError: could not convert string to float: 'three'",
    ],
    callout: "Start at the bottom line for the exception (`ValueError`) and bad value (`'three'`). Read one frame up for the exact file and line number.",
    notes:
      "Say: Uncomment line 32 or 38 in `day1/03_operators_and_tracebacks.py` live. Tell students to read the bottom line first for what failed, then look one line up for where.\n" +
      "TS/C# mental model: Same call stack as Node or .NET exceptions, just printed upside down with the newest frame and error at the bottom.\n" +
      "Next/Demo/Lab: Next slide contrasts `TypeError` and `ValueError`.",
  },
  {
    id: "live-debug-errors",
    part: "class-1",
    layout: "compare",
    eyebrow: "Class 1 · Debugging",
    title: "Live debugging: `TypeError` and `ValueError`",
    leftTitle: "Broken code",
    left: [
      {
        text: "Mixing `str` and `int` with `+` raises `TypeError`.",
        example: "`\"Open tickets: \" + 5` fails at runtime.",
      },
      {
        text: "Passing non-numeric text to `float()` raises `ValueError`.",
        example: "`float(\"three\")` crashes immediately.",
      },
    ],
    rightTitle: "Fix and habit",
    right: [
      {
        text: "Format numbers with an f-string or `str()`.",
        example: "`f\"Open tickets: {ticket_count}\"`",
      },
      {
        text: "Show clear prompt examples now; guard with `try / except`.",
        example: "`input(\"Hours (e.g. 2.5): \")` + `try / except ValueError`",
      },
    ],
    takeaway: "The error type tells you whether the bug is wrong types (`TypeError`) or bad content (`ValueError`).",
    notes:
      "Say: Quiz the room on the difference: `TypeError` means incompatible types; `ValueError` means the type is right (`str`) but the value is bad.\n" +
      "TS/C# mental model: `TypeError` is a TS/C# type mismatch caught at runtime; `ValueError` is C# `FormatException` in `double.Parse`.\n" +
      "Next/Demo/Lab: Next slide runs interactive CLI input in `day1/04_cli_input_basics.py`.",
  },
  {
    id: "cli-input-basics",
    part: "class-1",
    layout: "code",
    lang: "python",
    eyebrow: "Class 1 · CLI Input",
    title: "Reading CLI input and simple calculations",
    window: "day1/04_cli_input_basics.py",
    code: [
      "name = input(\"Developer name: \").strip()",
      "hours = float(input(\"Hours worked (e.g. 3.5): \"))",
      "rate = float(input(\"Hourly rate (PKR): \"))",
      "",
      "total = hours * rate * 1.15          # 15% engineering buffer",
      "print(f\"Developer: {name}\")",
      "print(f\"Total: PKR {total:,.2f}\")",
      "",
      "minutes = 90",
      "print(f\"{minutes} minutes = {minutes / 60:.2f} hours\")",
    ],
    callout: "Chain `.strip()` onto `input()` to clean spaces, then convert numeric strings with `float()` or `int()` before running calculator or unit-converter math.",
    notes:
      "Say: Run `day1/04_cli_input_basics.py`, then uncomment the `input()` lines live so students see keyboard input flowing into calculator and unit-converter f-strings.\n" +
      "TS/C# mental model: `input(prompt)` is synchronous stdin reading like C# `Console.ReadLine()`, without Node's async `readline` callbacks.\n" +
      "Next/Demo/Lab: Start Lab 1 (`day1/lab1_estimator.md`).",
  },
  {
    id: "lab-1-estimator",
    part: "class-1",
    layout: "exercise",
    eyebrow: "Class 1 · Lab 1",
    title: "Lab 1: Ticket Effort Estimator",
    prompt: "Review `day1/01_` through `day1/04_`, then create `my_labs/lab1_estimator.py` inside `week1/`:",
    items: [
      {
        text: "Prompt for `title`, `raw_hours`, `raw_rate`, and `raw_priority` with `input()` and `.strip()`.",
        example: "Default empty `title` to `'Untitled ticket'` and guard `float()` with `try / except ValueError`.",
      },
      {
        text: "Compute `subtotal = hours * rate`, 15% `buffer_amount`, and `total`.",
        example: "Test `3` hours at `4000` PKR -> total must print `PKR 13,800.00`.",
      },
      {
        text: "Print an f-string summary (`:.1f` hours, `:,.2f` PKR) and run the `" + '"Total: " + total`' + " bug drill.",
        example: "Read the `TypeError` bottom-up, then fix with an f-string.",
      },
    ],
    notes:
      "Say: Give students 25 minutes. Have everyone test `3` hours at `4000` to verify `13,800.00` and intentionally trigger `TypeError` once.\n" +
      "TS/C# mental model: Top-level script with `input()`, `float()`, `try / except ValueError`, and `print(f\"...\")`.\n" +
      "Next/Demo/Lab: Lab instructions live in `day1/lab1_estimator.md`; reference patterns are in `day1/01_` to `day1/04_`.",
  },
  {
    id: "class2-section",
    part: "class-2",
    layout: "section",
    eyebrow: "Class 2 · 11:30 to 14:45",
    title: "Control flow, collections, functions & modules",
    subtitle: "Walk `05_` through `10_` to build a modular, validated CLI Ticket Tracker in plain Python.",
    notes:
      "Say: Now we move from single-run scripts (`01` to `04`) to branching, loops, collections, functions, and modules (`05` to `10`).\n" +
      "TS/C# mental model: Moving from flat scripting to control flow, data structures, reusable pure functions, and file imports.\n" +
      "Next/Demo/Lab: Open `day1/05_booleans_and_conditionals.py` in VS Code.",
  },
  {
    id: "boolean-expressions",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Booleans",
    title: "Boolean expressions and truthy / falsy values",
    window: "day1/05_booleans_and_conditionals.py",
    code: [
      "hours = 6",
      "priority = \"high\"",
      "is_blocked = False",
      "",
      "needs_action = (hours >= 4) and (priority == \"high\")",
      "can_start = needs_action and (not is_blocked)",
      "",
      "# Falsy values: False, None, 0, 0.0, \"\", [], {}",
      "print(bool(\"\"), bool(0), bool([]))    # False False False",
      "print(bool(\"Fix\"), bool([\"T1\"]))      # True True",
    ],
    callout: "Every `if` and `while` checks a boolean expression. Empty values (`\"\"`, `0`, `[]`, `{}`, `None`) act as `False`, so `if not title:` catches blank strings cleanly.",
    notes:
      "Say: Walk through `and`, `or`, `not`, and show the 7 falsy values so `if not title:` makes instant sense.\n" +
      "TS/C# mental model: Unlike JS, empty `[]` and `{}` are falsy in Python! Watch out when `0` is a valid number: use `is None` instead of `not x`.\n" +
      "Next/Demo/Lab: Next slide shows `if / elif / else` and `is None` in `day1/05_booleans_and_conditionals.py`.",
  },
  {
    id: "conditionals-is-none",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Control Flow",
    title: "Conditional branching with `if / elif / else`",
    window: "day1/05_booleans_and_conditionals.py",
    code: [
      "priority, assignee = \"high\", None",
      "if priority == \"high\":",
      "    sla_hours = 4",
      "elif priority == \"medium\":",
      "    sla_hours = 24",
      "else:",
      "    sla_hours = 72",
      "",
      "if assignee is None:",
      "    print(f\"Priority={priority} (SLA {sla_hours}h) -> Unassigned\")",
    ],
    callout: "Python uses `elif` instead of `else if`. To check for `None`, write `if assignee is None:` or `is not None`, never `== None`.",
    notes:
      "Say: Run `day1/05_booleans_and_conditionals.py` and point out `elif` and `is None` for checking empty values safely.\n" +
      "TS/C# mental model: `elif` is `else if`; `is None` checks identity against the `None` singleton, like C# `is null`.\n" +
      "Next/Demo/Lab: Next slide opens `day1/06_loops.py` for `for` and `while` loops.",
  },
  {
    id: "loops-for-while",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Control Flow",
    title: "Loops: `for`, `range()`, and `while`",
    window: "day1/06_loops.py",
    code: [
      "for level in [\"low\", \"medium\", \"high\"]:",
      "    print(f\"- {level}\")",
      "",
      "for num in range(1, 4):     # 1, 2, 3 (stop 4 is excluded)",
      "    print(f\"Ticket #{num}\")",
      "",
      "retries = 3",
      "while retries > 0:",
      "    print(f\"Attempt remaining: {retries}\")",
      "    retries -= 1            # Update condition to avoid infinite loop!",
    ],
    callout: "Use `for` for sequences or fixed counts (`range()`). Use `while` for open-ended loops, and always update the condition or include `break` to avoid infinite loops.",
    notes:
      "Say: Emphasize that `range(1, 4)` stops before `4` (`1, 2, 3`), and remind students forgetting `retries -= 1` creates an infinite loop.\n" +
      "TS/C# mental model: `for x in items:` is TS `for (const x of items)` or C# `foreach`, not an index-based C-style `for` loop.\n" +
      "Next/Demo/Lab: Next slide adds `break` and `continue` from `day1/06_loops.py`.",
  },
  {
    id: "break-and-continue",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Control Flow",
    title: "Loop control: `break` and `continue`",
    window: "day1/06_loops.py",
    code: [
      "while True:",
      "    title = input(\"Title (or 'q' to stop): \").strip()",
      "    if title == \"q\":",
      "        break             # Exit loop immediately",
      "    if not title:",
      "        print(\"Title cannot be empty.\")",
      "        continue          # Skip rest and re-prompt",
      "    print(f\"Accepted: {title}\")",
    ],
    callout: "`break` exits the current loop immediately, while `continue` jumps straight to the next iteration. Every `while True` loop must have an obvious `break` path.",
    notes:
      "Say: Run `day1/06_loops.py` and point out `if not title:` catches empty strings `\"\"` after `.strip()`.\n" +
      "TS/C# mental model: `break` and `continue` match TS/C#; `if not title:` relies on Python truthiness where `\"\"`, `[]`, `{}`, `0`, `None` are falsy.\n" +
      "Next/Demo/Lab: Next slide opens `day1/07_collections_and_comprehensions.py`.",
  },
  {
    id: "collections-overview",
    part: "class-2",
    layout: "table",
    eyebrow: "Class 2 · Collections",
    title: "Choosing the right collection",
    definition: "Pick the data structure that matches how your code reads and updates records.",
    bigTable: true,
    columns: ["Type", "Ordered?", "Mutable?", "Use in Ticket Tracker"],
    rows: [
      ["`list`", "Yes", "Yes", "Ordered sequence of ticket dicts `[t1, t2]`"],
      ["`tuple`", "Yes", "No", "Fixed allowed priorities `(\"low\", \"medium\", \"high\")`"],
      ["`dict`", "Insertion", "Yes", "One ticket record `{\"id\": 1, \"title\": \"...\"}`"],
      ["`set`", "No", "Yes", "Unique tags or assignees `{\"api\", \"auth\"}`"],
    ],
    takeaway: "Reach for `tuple`, `dict`, or `set` when immutability, key lookup, or uniqueness matters.",
    notes:
      "Say: Ask students why `tuple` fits fixed priority constants while `list` fits growing ticket lists.\n" +
      "TS/C# mental model: `list` is Array/`List<T>`; `tuple` is a `readonly` tuple; `dict` is `Record`/`Dictionary<K,V>`; `set` is `Set`/`HashSet<T>`.\n" +
      "Next/Demo/Lab: Next three slides walk through `day1/07_collections_and_comprehensions.py`.",
  },
  {
    id: "lists-and-slicing",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Collections",
    title: "Lists and slicing (`[start:stop:step]`)",
    window: "day1/07_collections_and_comprehensions.py",
    code: [
      "codes = [\"T1\", \"T2\", \"T3\", \"T4\", \"T5\"]",
      "codes.append(\"T6\")         # Add to end",
      "",
      "first = codes[0]           # \"T1\"",
      "last = codes[-1]           # \"T6\"",
      "top_three = codes[:3]      # [\"T1\", \"T2\", \"T3\"]",
      "recent_two = codes[-2:]    # [\"T5\", \"T6\"]",
      "every_other = codes[::2]   # [\"T1\", \"T3\", \"T5\"]",
    ],
    callout: "Indexing starts at `0` from the front and `-1` from the back. Slicing always returns a new list and never mutates the original `codes` list.",
    notes:
      "Say: Demo `-1` and `[:3]` in Python. Remind students slicing returns a shallow copy and never raises out-of-range errors.\n" +
      "TS/C# mental model: `codes[-1]` replaces `codes[codes.length - 1]` (or C# `codes[^1]`); `codes[:3]` works like `.slice(0, 3)`.\n" +
      "Next/Demo/Lab: Next slide introduces ticket dictionaries and tag sets.",
  },
  {
    id: "dicts-and-sets",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Collections",
    title: "Dictionaries and sets in practice",
    window: "day1/07_collections_and_comprehensions.py",
    code: [
      "ticket = {",
      "    \"id\": 1,",
      "    \"title\": \"Add health route\",",
      "    \"priority\": \"high\",",
      "    \"done\": False,",
      "}",
      "assignee = ticket.get(\"assignee\", \"Unassigned\")",
      "",
      "tags = {\"api\", \"backend\", \"api\", \"sql\"}  # Unique items",
      "has_api = \"api\" in tags                  # Fast O(1) lookup",
    ],
    callout: "Use `ticket.get(key, default)` for optional fields so a missing key never raises `KeyError`. Use a `set` to drop duplicates and check membership fast.",
    notes:
      "Say: Show the difference between `ticket[\"assignee\"]` (`KeyError` crash) and `ticket.get(\"assignee\", \"Unassigned\")`.\n" +
      "TS/C# mental model: `dict.get(k, fallback)` is like `obj[k] ?? fallback` or C# `GetValueOrDefault`; `\"api\" in tags` is `tags.has(\"api\")`.\n" +
      "Next/Demo/Lab: Next slide filters and reshapes a list of ticket dicts with comprehensions.",
  },
  {
    id: "comprehensions",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Collections",
    title: "List and dictionary comprehensions",
    window: "day1/07_collections_and_comprehensions.py",
    code: [
      "tickets = [",
      "    {\"id\": 1, \"title\": \"Setup repo\", \"done\": True},",
      "    {\"id\": 2, \"title\": \"Fix 500 bug\", \"done\": False},",
      "]",
      "",
      "# List comprehension: titles of open tickets",
      "open_titles = [t[\"title\"] for t in tickets if not t[\"done\"]]",
      "",
      "# Dict comprehension: id to title lookup map",
      "title_by_id = {t[\"id\"]: t[\"title\"] for t in tickets}",
    ],
    callout: "Comprehensions transform and filter a collection in one expression. Keep them to one `if` condition; if logic gets nested, write a normal `for` loop.",
    notes:
      "Say: Read the list comprehension in plain English: take `t[\"title\"]`, for each `t` in `tickets`, if `t[\"done\"]` is false.\n" +
      "TS/C# mental model: `[t[\"title\"] for t in tickets if not t[\"done\"]]` is TS `tickets.filter(t => !t.done).map(t => t.title)` or C# LINQ `.Where().Select()`.\n" +
      "Next/Demo/Lab: Run `day1/07_collections_and_comprehensions.py`, then open `day1/08_functions_and_methods.py`.",
  },
  {
    id: "functions-basics",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Functions",
    title: "Writing plain Python functions",
    window: "day1/08_functions_and_methods.py",
    code: [
      "def calculate_total(hours, rate, buffer=0.15):",
      "    subtotal = hours * rate          # Local variable",
      "    return subtotal * (1 + buffer)",
      "",
      "def format_estimate(title, hours, rate):",
      "    total = calculate_total(hours, rate)",
      "    return f\"{title.strip()} -> PKR {total:,.2f}\"",
      "",
      "print(format_estimate(\"  Build login  \", 4.0, 2500.0))",
      "print(calculate_total(4.0, 2500.0, buffer=0.20))",
    ],
    callout: "Define a function with `def`, set optional default values like `buffer=0.15`, and return results with `return`. Variables created inside stay local.",
    notes:
      "Say: Emphasize that `subtotal` lives only inside `calculate_total`, and `return` sends the value back to the caller.\n" +
      "TS/C# mental model: `def fn(a, b=0.15):` works like JS `function fn(a, b = 0.15)`; without `return`, Python implicitly returns `None`.\n" +
      "Next/Demo/Lab: Next slide clarifies standalone functions vs dot methods.",
  },
  {
    id: "functions-vs-methods",
    part: "class-2",
    layout: "compare",
    eyebrow: "Class 2 · Functions",
    title: "Functions vs methods",
    leftTitle: "Functions: `fn(value)`",
    left: [
      {
        text: "Stand on their own and are called directly by name.",
        example: "`len(items)`, `print(x)`, `type(x)`",
      },
      {
        text: "Receive the data they work on inside parentheses.",
        example: "`float(\"3.5\")` or `calculate_total(4, 2500)`",
      },
    ],
    rightTitle: "Methods: `value.method()`",
    right: [
      {
        text: "Belong to an object and are called after a dot.",
        example: "`label.upper()`, `title.strip()`",
      },
      {
        text: "Operate directly on strings, lists, dicts, or classes.",
        example: "`items.append(\"tests\")`, `ticket.get(\"id\")`",
      },
    ],
    takeaway: "Functions take a value (`len(items)`); methods belong to a value (`items.append(\"tests\")`).",
    notes:
      "Say: Beginners often confuse `len(items)` with `items.append(x)`. Point out that functions take the target inside `( )`, while methods attach with `.`.\n" +
      "TS/C# mental model: Same split as standalone helper functions vs instance methods on `string`, `Array`, or `Dictionary`.\n" +
      "Next/Demo/Lab: Next slide covers the mutable default argument trap in `day1/08_functions_and_methods.py`.",
  },
  {
    id: "mutable-default-trap",
    part: "class-2",
    layout: "code",
    diff: true,
    eyebrow: "Class 2 · Functions",
    title: "The mutable default argument trap (`[]` vs `None`)",
    window: "day1/08_functions_and_methods.py",
    code: [
      " # Buggy: [] is created ONCE when def runs",
      " def add_tag(tag, tags=[]):",
      "     tags.append(tag)",
      "     return tags",
      "+# Safe: default to None, create fresh list inside call",
      "+def add_tag_safe(tag, tags=None):",
      "+    if tags is None:",
      "+        tags = []",
      "+    tags.append(tag)",
      "+    return tags",
    ],
    callout: "Python evaluates default argument values once at function definition time. Always default mutable parameters to `None` and create a fresh list inside the function.",
    notes:
      "Say: Walk through calling `add_tag(\"api\")` then `add_tag(\"auth\")`: the buggy version shares one hidden list across calls.\n" +
      "TS/C# mental model: Big gotcha! Unlike TS `tags = []` (fresh per call) or C# (compile-time constants only), Python evaluates default args once at `def` time.\n" +
      "Next/Demo/Lab: Run `day1/08_functions_and_methods.py`, then open `day1/09_modules_and_imports.py` and `day1/math_helper.py`.",
  },
  {
    id: "modules-and-imports",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Modules",
    title: "Modules, imports, and `__name__ == \"__main__\"`",
    window: "day1/09_modules_and_imports.py",
    code: [
      "import math_helper",
      "from math_helper import add, divide",
      "",
      "def main():",
      "    print(\"20 - 8 =\", math_helper.subtract(20, 8))",
      "    print(\"15 + 5 =\", add(15, 5))",
      "    print(\"15 / 4 =\", divide(15, 4))",
      "",
      "if __name__ == \"__main__\":",
      "    main()",
    ],
    callout: "Reuse functions across files with `import math_helper` or `from math_helper import add, divide`. Wrapping startup in `if __name__ == \"__main__\":` prevents side effects on import.",
    notes:
      "Say: Run `python day1/math_helper.py` first, then `python day1/09_modules_and_imports.py`, so students see `math_helper.py`'s `if __name__ == \"__main__\":` block does NOT fire on import.\n" +
      "TS/C# mental model: A `.py` file is an ES module; `if __name__ == \"__main__\":` guards CLI entrypoints so importing helpers stays side-effect-free.\n" +
      "Next/Demo/Lab: Now combine everything from Class 1 and Class 2 in `day1/10_ticket_tracker_combined.py`.",
  },
  {
    id: "input-process-output",
    part: "class-2",
    layout: "sequence",
    eyebrow: "Class 2 · Architecture",
    title: "Decompose into `input -> process -> output`",
    definition: "Split a messy `while True` loop into three focused layers so business logic stays testable without terminal prompts.",
    steps: [
      {
        label: "Input",
        text: "Read and strip raw CLI text in `run_interactive()`.",
        example: "`choice = input(\"Choose an option: \").strip()`",
      },
      {
        label: "Process",
        text: "Build or filter ticket dicts with zero `input()` calls.",
        example: "`create_ticket(tickets, title, priority)`",
      },
      {
        label: "Output",
        text: "Format and print rows to the terminal.",
        example: "`format_ticket(ticket)`",
      },
    ],
    takeaway: "Pure processing functions let you write `pytest` unit tests in Day 2 without mocking stdin.",
    notes:
      "Say: Explain that keeping `input()` and `print()` out of `create_ticket()` lets us reuse the exact same function in `pytest` and FastAPI tomorrow.\n" +
      "TS/C# mental model: Classic functional core / imperative shell: pure domain functions separated from console I/O.\n" +
      "Next/Demo/Lab: Next slide inspects `create_ticket()` inside `day1/10_ticket_tracker_combined.py`.",
  },
  {
    id: "input-validation",
    part: "class-2",
    layout: "code",
    lang: "python",
    eyebrow: "Class 2 · Architecture",
    title: "Validate input at the boundary",
    window: "day1/10_ticket_tracker_combined.py",
    code: [
      "VALID_PRIORITIES = (\"low\", \"medium\", \"high\")",
      "",
      "def create_ticket(tickets, title, priority=\"medium\"):",
      "    cleaned = title.strip()",
      "    level = priority.strip().lower()",
      "    if not cleaned or level not in VALID_PRIORITIES:",
      "        raise ValueError(\"Invalid title or priority.\")",
      "    ticket = {\"id\": len(tickets) + 1, \"title\": cleaned, \"priority\": level}",
      "    tickets.append(ticket)",
      "    return ticket",
    ],
    callout: "Never store raw CLI text directly. Normalize whitespace and case first, then raise `ValueError` when validation fails so bad records never enter `tickets`.",
    notes:
      "Say: Run `python day1/10_ticket_tracker_combined.py --demo` to show `.strip().lower()` normalization and `ValueError` validation.\n" +
      "TS/C# mental model: Validate untrusted input at the boundary before mutating state, just like validating a request DTO before saving.\n" +
      "Next/Demo/Lab: Start Lab 2 (`day1/lab2_cli_tracker.md`).",
  },
  {
    id: "lab-2-cli-tracker",
    part: "class-2",
    layout: "exercise",
    eyebrow: "Class 2 · Lab 2",
    title: "Lab 2: Interactive CLI Ticket Tracker",
    prompt: "Copy `day1/10_ticket_tracker_combined.py` to `my_labs/lab2_cli_tracker.py` and extend it:",
    items: [
      {
        text: "Add `filter_by_priority(tickets, priority)` using a list comprehension.",
        example: "Normalize with `.strip().lower()`, validate against `VALID_PRIORITIES`, or raise `ValueError`.",
      },
      {
        text: "Add `mark_done(tickets, ticket_id)` returning the updated ticket or `None`.",
        example: "Keep `input()` out of both helper functions.",
      },
      {
        text: "Wire `[5] Filter`, `[6] Mark done`, and `[7] Quit` into `run_interactive()`.",
        example: "Handle non-numeric IDs with `try / except ValueError` and check `ticket_id = 999`.",
      },
    ],
    notes:
      "Say: Give students 35 minutes after lunch to implement `filter_by_priority`, `mark_done`, and menu branches 5 to 7.\n" +
      "TS/C# mental model: Keep pure helper functions separate from the `while True` CLI loop, just like keeping business logic out of `Program.cs`.\n" +
      "Next/Demo/Lab: Guide is `day1/lab2_cli_tracker.md`; starting file is `day1/10_ticket_tracker_combined.py`.",
  },
  {
    id: "class3-section",
    part: "class-3",
    layout: "section",
    eyebrow: "Class 3 · 14:45 to 17:00",
    title: "Files, OOP, type hints & environments",
    subtitle: "Walk `11_` through `13_` to persist tickets to disk, model classes cleanly, and isolate dependencies.",
    notes:
      "Say: In Class 3 we stop losing tickets when the script exits. We add disk persistence (`11_`), OOP (`12_`), dataclasses + type hints (`13_`), and `.venv`.\n" +
      "TS/C# mental model: Moving from raw dicts in memory to file I/O, OOP classes, typed `@dataclass` models, and a `.venv` sandbox.\n" +
      "Next/Demo/Lab: Open `day1/11_file_io_basics.py` in VS Code.",
  },
  {
    id: "pathlib-paths",
    part: "class-3",
    layout: "code",
    lang: "python",
    eyebrow: "Class 3 · File paths",
    title: "Cross-platform paths with `pathlib.Path`",
    window: "day1/11_file_io_basics.py",
    code: [
      "from pathlib import Path",
      "",
      "data_folder = Path(\"sample_data\")",
      "data_folder.mkdir(exist_ok=True)",
      "",
      "csv_file = data_folder / \"tickets.csv\"   # Returns a Path object",
      "notes_file = data_folder / \"notes.txt\"",
      "notes_file.write_text(\"Line 1\\n\", encoding=\"utf-8\")",
      "",
      "# .open() modes: \"r\" read, \"w\" overwrite, \"a\" append, \"x\" new",
    ],
    callout: "`data_folder` is a `Path` object, so `data_folder / \"tickets.csv\"` returns a new `Path` with `.open()`. Modes: `\"r\"` read, `\"w\"` overwrite, `\"a\"` append, `\"x\"` create new.",
    notes:
      "Say: Explain why `/` works here: `Path` overloads `/` to join paths safely across Windows, Mac, and Linux, returning a `Path` object with `.open()`, `.read_text()`, and `.write_text()`.\n" +
      "TS/C# mental model: `Path` `/` = `path.join()` in Node or `Path.Combine()` in C#; `mkdir(exist_ok=True)` = `Directory.CreateDirectory()`.\n" +
      "Next/Demo/Lab: Next slide uses `with ... as file:` in `day1/11_file_io_basics.py`.",
  },
  {
    id: "json-csv-persistence",
    part: "class-3",
    layout: "code",
    lang: "python",
    eyebrow: "Class 3 · Persistence",
    title: "JSON for state, CSV for exports, and `with`",
    window: "day1/11_file_io_basics.py",
    code: [
      "import csv, json",
      "from pathlib import Path",
      "",
      "Path(\"tickets.json\").write_text(json.dumps(tickets, indent=2), encoding=\"utf-8\")",
      "",
      "csv_file = Path(\"tickets.csv\")",
      "with csv_file.open(\"w\", newline=\"\", encoding=\"utf-8\") as file:",
      "    writer = csv.DictWriter(file, fieldnames=[\"id\", \"title\", \"status\"])",
      "    writer.writeheader()",
      "    writer.writerows(tickets)",
    ],
    callout: "`with ... as file:` opens the file, binds it to `file`, and auto-closes it when the block exits. Use JSON for app state and CSV (`newline=\"\"`) for spreadsheets.",
    notes:
      "Say: Highlight `with ... as file:`: it guarantees the file closes even if an error happens inside the block. Pass `newline=\"\"` on CSV writes to avoid blank lines on Windows.\n" +
      "TS/C# mental model: `json.dumps`/`json.loads` = `JSON.stringify`/`JSON.parse`; `with ... as file:` = C# `using var file = ...` deterministic disposal.\n" +
      "Next/Demo/Lab: Next slide recovers from missing or broken files in `day1/11_file_io_basics.py`.",
  },
  {
    id: "try-except-else-finally",
    part: "class-3",
    layout: "code",
    lang: "python",
    eyebrow: "Class 3 · Error handling",
    title: "Recover cleanly with `try / except / else / finally`",
    window: "day1/11_file_io_basics.py",
    code: [
      "def load_raw_tickets(path):",
      "    try:",
      "        data = json.loads(path.read_text(encoding=\"utf-8\"))",
      "    except (FileNotFoundError, json.JSONDecodeError) as err:",
      "        print(f\"Fallback for {path.name}: {err}\")",
      "        return []",
      "    else:",
      "        return data",
      "    finally:",
      "        print(f\"Finished load check for {path.name}\")",
    ],
    callout: "Catch specific exceptions instead of bare `except:`. The `else` block runs only when `try` succeeds, and `finally` runs every time.",
    notes:
      "Say: Run `day1/11_file_io_basics.py`, then walk missing-file and corrupt-JSON recovery. Catch specific exceptions so real bugs never hide.\n" +
      "TS/C# mental model: `try/except` = C# `try/catch (FileNotFoundException)` (`else` runs only when `try` succeeds; `finally` works just like TS/C# `finally`).\n" +
      "Next/Demo/Lab: Open `day1/12_oop_basics.py` for classes and inheritance.",
  },
  {
    id: "oop-classes-inheritance",
    part: "class-3",
    layout: "code",
    lang: "python",
    eyebrow: "Class 3 · OOP",
    title: "Classes, `__init__`, `self`, and inheritance",
    window: "day1/12_oop_basics.py",
    code: [
      "class Ticket:",
      "    def __init__(self, title, priority=\"medium\"):",
      "        self.title, self.priority = title.strip(), priority",
      "    def summary(self):",
      "        return f\"[{self.priority.upper()}] {self.title}\"",
      "",
      "class BugTicket(Ticket):              # Inheritance (is-a)",
      "    def __init__(self, title, severity=\"p1\"):",
      "        super().__init__(title, priority=\"high\")",
      "        self.severity = severity",
    ],
    callout: "A class bundles attributes on `self` with methods like `summary()`. Inheritance (`class BugTicket(Ticket):`) uses `super().__init__()` when child is-a specialized parent.",
    notes:
      "Say: Walk through `__init__` and explicit `self`, then point out `class BugTicket(Ticket):` syntax for inheritance (`is-a`).\n" +
      "TS/C# mental model: `__init__` is the `constructor`, explicit `self` replaces `this`, and `super().__init__(...)` matches `super(...)` / `: base(...)`.\n" +
      "Next/Demo/Lab: Next slide contrasts inheritance with composition in `day1/12_oop_basics.py`.",
  },
  {
    id: "composition-vs-inheritance",
    part: "class-3",
    layout: "compare",
    eyebrow: "Class 3 · OOP design",
    title: "Spot composition in 3 clues (has-a)",
    leftTitle: "3 clues in `OrderProcessor`",
    left: [
      { text: "1. Normal class header (no parent inside `()`).", example: "`class OrderProcessor:`" },
      { text: "2. Store another object on `self` in `__init__`.", example: "`self.sender = sender`" },
      { text: "3. Delegate work to that stored object.", example: "`self.sender.deliver(contact, msg)`" },
    ],
    rightTitle: "Swap components cleanly",
    right: [
      { text: "Pass `EmailSender()` for email delivery.", example: "`OrderProcessor(EmailSender())`" },
      { text: "Pass `SmsSender()` for SMS delivery.", example: "`OrderProcessor(SmsSender())`" },
      { text: "Use composition for stores and services.", example: "`TicketStore` stores `self._path` in `13_`" },
    ],
    takeaway: "Inheritance means 'is-a' (`BugTicket` is a `Ticket`); composition means 'has-a' (`OrderProcessor` has a `sender`).",
    notes:
      "Say: Teach the 3 clues because composition has no special Python keyword! Show how `OrderProcessor` swaps `EmailSender()` for `SmsSender()` with zero edits.\n" +
      "TS/C# mental model: Composition is constructor dependency injection (`this.sender = sender`), preferred over deep inheritance trees.\n" +
      "Next/Demo/Lab: Next slide summarizes encapsulation, polymorphism, overloading, and inner classes from `day1/12_oop_basics.py`.",
  },
  {
    id: "oop-pillars-simple",
    part: "class-3",
    layout: "explain",
    eyebrow: "Class 3 · OOP",
    title: "Everyday OOP concepts in Python",
    definition: "Python keeps OOP lightweight using naming conventions, overridden methods, and default arguments.",
    points: [
      {
        label: "Encapsulation",
        text: "Prefix internal fields with `_` and update them only through methods.",
        example: "`self._balance` guarded by `Wallet.deposit()`",
      },
      {
        label: "Polymorphism & overriding",
        text: "Subclasses override a method so one loop handles mixed types.",
        example: "`BugTicket.summary()` overrides `Ticket.summary()`",
      },
      {
        label: "Overloading via defaults",
        text: "Python forbids duplicate `def` names; use optional default params.",
        example: "`def add(self, a, b, c=0):`",
      },
    ],
    note: "Bonus: Python supports inner classes (`class Engine:` inside `Car`), though top-level classes plus composition are preferred.",
    takeaway: "Use `_internal` fields, shared method names, and default arguments instead of heavy boilerplate.",
    notes:
      "Say: Run `day1/12_oop_basics.py` to demonstrate `Wallet`, `[t1, t2, bug]` calling `.summary()`, `Calculator.add(2, 3)` vs `add(2, 3, 4)`, and `Car.Engine`.\n" +
      "TS/C# mental model: `_balance` is a convention like C# `private`; no method overloading by signature in Python so default args fill that role.\n" +
      "Next/Demo/Lab: Next slide explains optional type hints before opening `day1/13_oop_and_persistence.py`.",
  },
  {
    id: "why-type-hints",
    part: "class-3",
    layout: "compare",
    eyebrow: "Class 3 · Type hints",
    title: "Where do `: int` and `: float` come from?",
    definition: "Plain Python needs no type labels. Python 3.5+ added optional hints for tools and frameworks.",
    leftTitle: "Plain Python (Classes 1 and 2)",
    left: [
      "`def total(hours, rate):` runs with no type labels.",
      "Python checks value types at runtime, not before.",
      "Great for fast scripts, harder to validate in larger apps.",
    ],
    rightTitle: "Optional Type Hints (Class 3+)",
    right: [
      "Add labels like `: int`, `: float`, and `-> list[Ticket]`.",
      "Python ignores hints at runtime; they are optional metadata.",
      "VS Code, `@dataclass`, and **FastAPI + Pydantic** read them.",
    ],
    takeaway: "Type hints are optional labels powering editor help, dataclasses, and FastAPI validation.",
    notes:
      "Say: Clarify that plain Python still works and Python ignores type hints at runtime. Class 3 adds `: int`, `: float`, and `-> list[Ticket]` so tools and frameworks can read your data shapes.\n" +
      "TS/C# mental model: Unlike C# (compiled) or TypeScript (erased at build time), Python keeps type hints as runtime metadata so `@dataclass` and FastAPI/Pydantic can inspect them.\n" +
      "Next/Demo/Lab: See `@dataclass` and type hints in action inside `day1/13_oop_and_persistence.py`.",
  },
  {
    id: "dataclass-oop",
    part: "class-3",
    layout: "code",
    lang: "python",
    eyebrow: "Class 3 · OOP",
    title: "Built-in `@dataclass` and `Literal`",
    window: "day1/13_oop_and_persistence.py",
    code: [
      "from dataclasses import dataclass   # built-in standard library",
      "from typing import Literal          # built-in standard library",
      "",
      "Priority = Literal[\"low\", \"medium\", \"high\"]",
      "",
      "@dataclass",
      "class Ticket:",
      "    id: int",
      "    title: str",
      "    priority: Priority = \"medium\"",
    ],
    callout: "Both `dataclass` and `Literal` ship with Python (zero `pip install`). `@dataclass` auto-generates `__init__` and `==`; `Literal[...]` restricts a field to exact allowed values (like TS `\"low\" | \"medium\" | \"high\"`).",
    notes:
      "Say: Stress that `dataclasses` and `typing.Literal` are built into Python with zero extra installs. `@dataclass` writes `__init__`, `==`, and `__repr__` (pronounced 'rep-er', for representation, so `print(ticket)` prints `Ticket(id=1, ...)` instead of a memory address).\n" +
      "TS/C# mental model: `@dataclass` = C# `record` (`__repr__` = `ToString()`); `Literal[\"low\", \"medium\", \"high\"]` = TS string literal union or lightweight C# `enum`.\n" +
      "Next/Demo/Lab: Run `python day1/13_oop_and_persistence.py --demo`, then start `day1/lab3_persistent_store.md`.",
  },
  {
    id: "lab3-exercise",
    part: "class-3",
    layout: "exercise",
    eyebrow: "Class 3 · Live Demo & Lab 3",
    title: "Lab 3: Persistent Ticket Store with OOP",
    prompt: "Copy `day1/13_oop_and_persistence.py` to `my_labs/lab3_persistent_store.py` and complete Lab 3:",
    items: [
      {
        text: "Add `update_status(self, ticket_id: int, new_status: Status) -> Ticket | None`.",
        example: "Load tickets, update `ticket.status`, save to JSON, or return `None`.",
      },
      {
        text: "Verify restart persistence and corrupt JSON recovery.",
        example: "Edit `tickets.json` to `{broken json` and confirm zero crash.",
      },
      {
        text: "Export your saved tickets to CSV and open the file in VS Code.",
        example: "All standard library; zero third-party packages needed on Day 1.",
      },
    ],
    notes:
      "Say: Demo `python day1/13_oop_and_persistence.py --demo`, then give students 30 minutes for Lab 3. Walk the room checking `update_status` and corrupt-JSON recovery.\n" +
      "TS/C# mental model: Moving from raw JSON dicts to a typed `@dataclass Ticket` model plus a `TicketStore` repository.\n" +
      "Next/Demo/Lab: Complete `day1/lab3_persistent_store.md`, then wrap up Day 1 and preview Day 2 (Classes 4 & 5).",
  },
  {
    id: "day-1-wrap-up",
    part: "class-3",
    layout: "checklist",
    eyebrow: "Wrap-up",
    title: "Day 1 recap and Day 2 preview",
    items: [
      "Verified Python, VS Code, Git, and working directory setup (`week1/`).",
      "Mastered plain Python basics, control flow, collections, functions, and modules (`01` to `10`).",
      "Built a validated CLI Ticket Tracker and read tracebacks bottom to top.",
      "Added `pathlib`, JSON/CSV persistence, `try/except`, OOP, `@dataclass`, and `Literal` (`11` to `13`).",
      "**Day 2 (09:00 AM, Classes 4 & 5):** `.venv`, Git/PRs, `pytest`, FastAPI, SQLite, Streamlit, and Sprint.",
    ],
    takeaway: "Commit or back up your `my_labs/` files before leaving so Day 2 starts fast.",
    notes:
      "Say: Recap Classes 1 to 3 shipped today (`01_` to `13_`) and preview tomorrow at 09:00 AM (Classes 4 & 5): Git/PRs, `pytest`, FastAPI, SQLite, Streamlit, and Integration Sprint.\n" +
      "TS/C# mental model: Day 1 covered core syntax, CLI structure, file persistence, and OOP; Day 2 layers on Git, `pytest`, REST APIs, and SQLite.\n" +
      "Next/Demo/Lab: Confirm everyone saves `my_labs/lab1_estimator.py`, `my_labs/lab2_cli_tracker.py`, and `my_labs/lab3_persistent_store.py` before Day 2 (`module-01-day-2.ts`).",
  },
];
