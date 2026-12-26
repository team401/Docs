---
title: "Hardware Setup"
description: Get the robot controller and radio ready to run code.
---

Set up the controller and the radio before you deploy code to a robot.

1. [Install the matching Driver Station](/programming/getting-started/optional-software/#driver-station).
2. Update the controller and set its team number, as shown below.
3. [Program the radio](/programming/hardware-setup/radio-programming/).
4. Deploy from WPILib VS Code. Press `Ctrl+Shift+P` and run **WPILib: Deploy Robot Code**.

:::caution
Put the robot on blocks and clear the area before you enable it for the first time.
:::

## Systemcore (2027)

1. Check which image you need. The first part of the version has to match WPILib, so WPILib `2027.1` needs a `2027.1` image.
2. Download the `.llupdate` file from the [Systemcore releases page](https://github.com/LimelightVision/systemcore-os-public/releases). Units from the first FRC alpha test have no port labels and use the **alpha** image. Every other unit uses the **beta** image.
3. Connect to the Systemcore with USB-C or its Wi-Fi network. The network name and password are on its screen.
4. Go to `http://robot.local/configure`. Under **OS Update**, select the file and click **Flash Update**. It takes a few minutes and restarts.
5. On the same page, set the team number to `401`.

The [WPILib imaging guide](https://docs.wpilib.org/en/latest/docs/zero-to-motion/imaging-your-systemcore.html) has pictures. If the web page won't load, see the [recovery steps](https://github.com/wpilibsuite/SystemcoreTesting#flashing-os-updates-with-flash-mode-backupbefore-image-12).

:::danger
Power the Systemcore straight from the robot's power distribution board. Don't use a voltage regulator.
:::

## roboRIO (2026 and older)

Use the roboRIO Imaging Tool from [FRC Game Tools](/programming/getting-started/optional-software/#driver-station) and follow the 2026 guide for the [roboRIO 2](https://docs.wpilib.org/en/2026/docs/zero-to-robot/step-3/roborio2-imaging.html) or the [roboRIO 1](https://docs.wpilib.org/en/2026/docs/zero-to-robot/step-3/imaging-your-roborio.html).
