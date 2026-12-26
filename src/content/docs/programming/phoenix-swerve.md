---
title: "Using Phoenix Swerve"
description: Generate swerve constants with Phoenix Tuner X, and fix common problems.
---

In a swerve drive, each wheel can turn on its own, so the robot can move in any direction while facing any direction. For how it works, see [Team 6624's swerve page](https://compendium.readthedocs.io/en/latest/tasks/drivetrains/swerve.html).

## Generate the code

We use the [Swerve Project Generator](https://v6.docs.ctr-electronics.com/en/latest/docs/tuner/tuner-swerve/index.html) in CTRE's Phoenix Tuner X. It checks each module, finds the encoder offsets and writes a `TunerConstants` file.

1. Install [Phoenix Tuner X](/programming/getting-started/optional-software/#vendor-tools) and connect to the robot.
2. Put the robot on blocks so the wheels are off the floor.
3. Open **Mechanisms**, then **Swerve Project Generator**, and follow the steps.

The Phoenix 6 library in the robot project has to be from the same year as the robot's firmware.

## Tips

- If the **Start** and **Stop** buttons are missing when you [verify steer](https://v6.docs.ctr-electronics.com/en/latest/docs/tuner/tuner-swerve/validating-drivetrain.html#verify-steer), they're hidden under the toolbar. Hide the toolbar to see them.
- `kSlipCurrent` in `TunerConstants` is the current where the wheels start to slip, **for one motor**. It isn't the total for the drivetrain.
- When you control the drivetrain with `setControl(...)`, add `.withDriveRequestType(DriveRequestType.Velocity)`. Without it, the drivetrain ignores the feedforward and feedback values you tuned.

```java
setControl(
    new SwerveRequest.FieldCentric()
        .withVelocityX(vx)
        .withVelocityY(vy)
        .withRotationalRate(omega)
        .withDeadband(0.0)
        .withRotationalDeadband(0.0)
        .withDriveRequestType(DriveRequestType.Velocity));
```
