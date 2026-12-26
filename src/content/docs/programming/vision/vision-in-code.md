---
title: "Vision in Robot Code"
description: Add coppercore's vision library to a robot project and read its logs.
---

Coppercore's `vision` library reads camera results from PhotonVision, rejects bad position estimates and sends the rest to the drivetrain.

:::danger[Not ready for the 2027 field coordinates]
Coppercore 2026.3.4 rejects every position with a negative X or Y. In WPILib 2027, (0, 0) is the center of the field, so most of the field has a negative X or Y. Don't use this version with 2027 coordinates.
:::

## Add the library

Add this to `dependencies` in the robot project's `build.gradle`, next to the other coppercore lines:

```groovy
dependencies {
    // ...
    implementation "io.github.team401.coppercore:vision:$coppercoreVersion"
}
```

You also need the PhotonLib vendor library and AdvantageKit.

## Create the VisionLocalizer

Create the drive subsystem first, then the `VisionLocalizer`. It takes:

- A method that accepts position measurements, such as `drive::addVisionMeasurement`
- The AprilTag layout for the field
- A `VisionGainConstants`, which holds the tuning values
- One `CameraConfig` for each camera

Each `CameraConfig` has the camera's IO class and the transform from the center of the robot to the camera. Use `CameraConfig.fixed` for a camera that doesn't move, and `CameraConfig.mobile` for one that does, such as a camera on a turret.

The IO class depends on where the code is running.

### Real robot

The name has to match the camera's name in PhotonVision exactly.

```java
vision =
    new VisionLocalizer(
        drive::addVisionMeasurement,
        tagLayout,
        new VisionGainConstants(),
        CameraConfig.fixed(new VisionIOPhotonReal("front"), robotToFrontCamera),
        CameraConfig.fixed(new VisionIOPhotonReal("back"), robotToBackCamera));
```

### Simulation

The simulated camera also needs the robot's position and the camera type:

```java
CameraConfig.fixed(
    new VisionIOPhotonSim("front", drive::getPose, VisionLocalizer.CameraType.FIXED),
    robotToFrontCamera)
```

### Replay

Replay reads camera data from a log, so the IO does nothing. Add the same number of cameras as the real robot:

```java
CameraConfig.fixed(new VisionIO() {}, Transform3d.kZero)
```

If the drive subsystem isn't ready when you create the `VisionLocalizer`, pass a method that does nothing and call `vision.setVisionConsumer(...)` later. Don't forget the second step, or the robot will ignore its cameras.

## Tuning

`VisionGainConstants` decides which estimates to reject and how much to trust the rest. The defaults are only a starting point.

| Value | Default | What it does |
| --- | --- | --- |
| `maxAcceptedDistanceMeters` | 10.0 | Rejects estimates from tags that are farther away on average |
| `maxZCutoff` | 0.75 | Rejects estimates that put the robot too far above or below the floor, in meters |
| `maxSingleTagAmbiguity` | 0.3 | Rejects unclear estimates that come from one tag |
| `linearStdDevFactor` | 0.02 | Higher means trust the camera's position less |
| `angularStdDevFactor` | 0.06 | Higher means trust the camera's angle less |

It also rejects estimates that are off the field. To trust one camera less than the others, pass a `stdDevFactor` to its `CameraConfig`.

## Read the logs

Open the log or a live connection in AdvantageScope.

| Where | What it shows |
| --- | --- |
| `Vision/Camera0`, `Vision/Camera1`, and so on | Raw data from each camera: whether it's connected, which tags it sees and how far away they are |
| `RealOutputs/Vision` | The estimates from each camera and a summary of all of them, split into accepted and rejected |

Start with these checks:

- **A camera that rarely sees two or more tags** may need to be moved or angled differently.
- **Rejected poses that look correct** mean a limit in `VisionGainConstants` is too strict.
- **Accepted poses that jump around** mean a limit is too loose, or the camera needs to be [calibrated](/programming/vision/camera-setup/#calibrate-each-camera) again.
