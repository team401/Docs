---
title: "Getting Started"
description: Set up your computer and learn how the programming team works.
---

Follow the steps in this document to begin contributing to robot software projects on the team.

## Create GitHub Account

First, you will need to [create a GitHub account](https://github.com) in order to access the code repositories the team uses. Give your username to the lead programmer or a programming mentor, and they will add you to the [team401 organization](https://github.com/team401). Accept the invitation in your email.

## Install Required Software

Next, download the required software:

- [Installing Git](/programming/getting-started/installing-git/)
- [Installing WPILib](/programming/getting-started/installing-wpilib/)

After these programs are installed, your development environment is ready to use.

### Install Optional Software

You can write and simulate code without anything else. If you work on a real robot or its hardware, see [Optional Software](/programming/getting-started/optional-software/). Setting up the robot controller and radio is in [Electrical](/electrical/).

## Learn the Language

On 401, we use Java to program the robot. If you're coming from AP CSA, read the [Post-CSA Supplement](/programming/getting-started/post-csa/). If you're new to Java, start with a free course such as [Codecademy's Learn Java](https://www.codecademy.com/learn/learn-java) or the [University of Helsinki's Java course](https://java-programming.mooc.fi/).

## Understand the Process

Becoming familiar with the following resources is required before contributing to the repository:

- The [Software Development Workflow](/programming/software-workflow/) defines the process for making code changes on the team.
- Learn about our [Coding Standards](/programming/coding-standards/) to ensure your code passes review.

## Understand our library: coppercore

[Coppercore](https://github.com/team401/coppercore) is our own Java library. It holds code that we reuse every year, so we don't write it again each season. It includes:

| Library | What it has |
| --- | --- |
| `controls` | State machines and other control code |
| `geometry` | Shapes and positions on the field |
| `math` | Math helpers for angles, gear ratios and interpolation |
| `monitors` | Battery voltage alerts and total current |
| `parameter_tools` | Constants loaded from JSON files, and values you can tune while the robot runs |
| `vision` | [Reading cameras and AprilTags](/programming/vision/vision-in-code/) |
| `wpilib_interface` | Code that works with WPILib, such as [Drive With Joysticks](/programming/drive-with-joysticks/) |

### Use coppercore in a project

1. Find the newest version on the [releases page](https://github.com/team401/coppercore/releases). Use one from the same year as your robot project. The 2026 versions are for WPILib 2026.

2. In the project's `build.gradle`, make sure `repositories` has `mavenCentral()`:

   ```groovy
   repositories {
       mavenCentral()
   }
   ```

3. Add the version and the libraries you need to `dependencies`. Leave the `v` off the version number.

   ```groovy
   dependencies {
       def coppercoreVersion = "2026.3.4"

       implementation "io.github.team401.coppercore:math:$coppercoreVersion"
       implementation "io.github.team401.coppercore:wpilib_interface:$coppercoreVersion"
   }
   ```

4. Build the project while you're online, so Gradle can download the libraries.

To try coppercore changes that aren't released yet, see the [coppercore README](https://github.com/team401/coppercore#readme).
