---
title: "Team 401 Code Standards"
description: How we format, name and review robot code.
---

Code standards keep all of our code looking the same, so anyone on the team can read and change it.

We start from the [Google Java Style Guide](https://google.github.io/styleguide/javaguide.html). This page lists what matters most and where we differ. If this page doesn't cover something, follow Google's guide.

## Formatting is automatic

You don't have to format code by hand. Our robot projects use [Spotless](https://github.com/diffplug/spotless), which formats every Java file **each time you build**.

- **To format without building:** run `./gradlew spotlessApply` in the terminal.
- **To format one file in VS Code:** press `Ctrl+Shift+P` and run **Format Document**. This needs the Spotless Gradle extension, which has the ID `richardwillis.vscode-spotless-gradle`.

Build before you commit, so formatting changes don't show up later in someone else's pull request.

Indentation depends on the repository. The 2026 robot code uses 2 spaces, and coppercore uses 4. Let Spotless decide, and don't change its settings in the middle of a season.

## Names

- Use `camelCase` for variables and methods, such as `fluffyDog`. Use `PascalCase` for classes.
- Don't use prefixes such as `m_robotContainer`. If you copy code from a WPILib example, rename the variables.
- Say what a value is and what units it's in, but keep it short. Use `travelDistanceMeters`, not `distance` or `distanceToTravelInMeters`.
- Name commands after what they do. If a command is only for auto, start its name with `Auto`, such as `AutoIntake`, or put it in an `auto` folder.

## Writing code

- Always use braces with `if` and `else`, on more than one line. Don't write `if (true) { completeAction(); }`.
- Write one statement on each line. Don't write `first(); second();`.
- Declare one variable on each line. Don't write `int a, b = 5;`.
- Add parentheses to long math expressions. Don't expect readers to remember Java's order of operations.

## Code review

Reviewers will comment on style and readability, and they may ask for changes that seem small. They aren't criticizing your skills. We need all of our code to **look the same**.

See [Software Development Workflow](/programming/software-workflow/#code-review) for how reviews work.
