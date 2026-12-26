---
title: "Drive With Joysticks Command"
description: Use coppercore's DriveWithJoysticks command to drive a swerve robot.
---

`DriveWithJoysticks` is a command in coppercore's `wpilib_interface` library. It turns two joysticks into field-centric swerve driving, and it adds:

- A deadband, so a joystick that isn't perfectly centered doesn't move the robot
- An exponent, so small joystick movements give finer control
- Maximum speeds that you can change while driving, such as for a slow mode

## Add the library

Add this to `dependencies` in the robot project's `build.gradle`, next to the other coppercore lines:

```groovy
dependencies {
    // ...
    implementation "io.github.team401.coppercore:wpilib_interface:$coppercoreVersion"
}
```

See [Use coppercore in a project](/programming/getting-started/#use-coppercore-in-a-project) for how to choose a version.

## Set up the drive subsystem

The drive subsystem has to implement `DriveTemplate`, which has one method:

```java
public void setGoalSpeeds(ChassisSpeeds goalSpeeds, boolean fieldCentric);
```

The command calls it every loop while it's running. `DriveTemplate` is an interface, so your class still extends `SubsystemBase`. This example is a shorter version of our 2026 code:

```java
public class Drive extends SubsystemBase implements DriveTemplate {
    // ...

    @Override
    public void setGoalSpeeds(ChassisSpeeds goalSpeeds, boolean fieldCentric) {
        if (!fieldCentric) {
            runVelocity(goalSpeeds);
            return;
        }

        // "Forward" is away from the driver, so turn it around for red.
        boolean isRed = DriverStation.getAlliance().orElse(Alliance.Blue) == Alliance.Red;
        Rotation2d rotation = isRed ? getRotation().plus(Rotation2d.kPi) : getRotation();

        runVelocity(ChassisSpeeds.fromFieldRelativeSpeeds(goalSpeeds, rotation));
    }
}
```

`runVelocity` is the method from the AdvantageKit swerve template that sends speeds to the modules.

:::caution[WPILib 2027]
This example is for 2026. In 2027 the field's +X direction points toward the blue alliance, so the red and blue directions change. Test this with the robot on blocks before you drive it.
:::

## Use the command

Make it the drive subsystem's default command:

```java
drive.setDefaultCommand(
    new DriveWithJoysticks(
        drive,
        leftJoystick, // CommandJoystick: moves the robot
        rightJoystick, // CommandJoystick: turns the robot
        MetersPerSecond.of(4.0), // maximum speed
        RadiansPerSecond.of(Math.PI), // maximum turning speed
        0.1, // deadband, from 0 to 1
        2.0)); // exponent
```

The numbers are examples. The maximum speeds shouldn't be higher than what your drivetrain can do.

If you don't use `CommandJoystick`, another constructor takes three `Supplier<Double>` values: X, Y and rotation.

## Tuning

| Problem | Try |
| --- | --- |
| The robot moves when nobody touches the joysticks | Raise the deadband, such as from 0.05 to 0.1 |
| Slow movements are hard to control | Raise the exponent. At 2.0, half joystick gives a quarter of full speed |
| The robot doesn't move at all | Check that `setGoalSpeeds` sends the speeds to the modules |

To change the top speed while driving, such as from a button, call `setMaxSpeeds` on the command.
