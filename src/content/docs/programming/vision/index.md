---
title: "Vision"
description: How our robots use cameras and AprilTags to know where they are.
---

Our robots use cameras to find AprilTags on the field and work out where the robot is. Three parts work together:

1. **Cameras** send pictures to a small computer on the robot, called the coprocessor.
2. **[PhotonVision](https://photonvision.org)** runs on the coprocessor. It finds the tags and estimates the robot's position.
3. **Coppercore's vision library** runs in the robot code. It rejects bad estimates and sends the good ones to the drivetrain's pose estimator. It's based on the AdvantageKit vision template.

## Set up a robot

1. [Set up the coprocessor](/programming/vision/coprocessor-setup/)
2. [Set up the cameras](/programming/vision/camera-setup/), and calibrate each one
3. [Add vision to the robot code](/programming/vision/vision-in-code/)
4. [Turn on overlayroot](/programming/vision/overlayroot/) so a sudden power loss can't damage the coprocessor

## Learn more

- [Using AprilTags](/programming/vision/apriltags/)
- [What affects AprilTag accuracy](/programming/vision/apriltag-accuracy/)
- [Common PhotonVision problems](/programming/vision/photonvision-problems/)

:::caution[Match your versions]
PhotonVision on the coprocessor and PhotonLib in the robot project must be the same version. For a 2027 robot, check the [compatibility table](https://github.com/wpilibsuite/SystemcoreTesting#third-party-library-compatibility-by-wpilib-version) first. As of December 2026, there was no PhotonLib release for the WPILib 2027 beta.
:::
