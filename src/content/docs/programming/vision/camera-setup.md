---
title: "Setting Up The Cameras"
description: Match cameras to USB ports, name them and calibrate them.
---

## Match each camera to a port

PhotonVision numbers cameras in the order they connect, so the number can change. Use the camera's **unique path** instead. It tells you which USB port the camera is plugged into, and you can see it in the camera's details in PhotonVision.

This picture shows a camera's details, with the device ID and unique path highlighted in yellow:

![Camera details in PhotonVision, with the device ID and unique path highlighted](./images/example-deviceID-and-unique-path.png)

This chart shows the path of each USB port on our current coprocessor:

![Chart of the USB ports on the coprocessor and their paths](./images/ports-of-pc-diagram.png)

Once a robot's cameras are set up, label each cable with its port. Always plug it back into the same one.

## Name each camera

Give each camera a different name that says where it is on the robot, such as `front-right` or `back-center`. The name in PhotonVision has to match the name in the robot code exactly.

## Calibrate each camera

A camera has to be calibrated at the resolution you use, or its position estimates will be wrong. Every camera is slightly different, so calibrate each one, even if they're the same model.

You can use either tool:

- **[cal.team401.org](https://cal.team401.org)** is our own tool. Plug the camera into a computer and open the site in Chrome or Edge. It also helps you focus the lens, and you can save the result for the team.
- **PhotonVision's calibration page** works with the camera already on the robot. Follow the [PhotonVision calibration guide](https://docs.photonvision.org/en/latest/docs/calibration/calibration.html).

For a good calibration:

- Focus the lens first, and lock it. If you change the focus later, calibrate again.
- Use a ChArUco board that's completely flat, such as one mounted on a stiff panel.
- Take pictures from many angles and distances, and cover the edges and corners of the picture.
- Use plenty of even light.

Save a copy of the calibration `.json` file somewhere the whole team can find it.
