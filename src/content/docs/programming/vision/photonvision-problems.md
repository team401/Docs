---
title: "Common PhotonVision Problems"
description: Fixes for common PhotonVision camera and connection problems.
---

## When I select one of my cameras, the feed doesn't change, and my settings don't persist

Assuming you waited a few seconds before trying to change settings, this is most likely happening because the name of your camera is the same as that of another camera. If you're using Arducam cameras, install the [Arducam Serial Number Modification Tool](https://docs.arducam.com/UVC-Camera/Serial-Number-Tool-Guide/#software) and change the name of one or both of the conflicting cameras. We recommend naming cameras in accordance with their position on the robot, eg: `front-right`, `back-center`.

## I can't ping my coprocessor

Ping (or ssh) the hostname, such as `photonvision.local`, instead of the IP address. PhotonVision can manage the network settings itself, so the address may not be the one you set in Ubuntu.

If that doesn't work, make sure your laptop is on the robot's network. PhotonVision needs a radio or router. It doesn't work with a cable straight from the laptop to the coprocessor.

## I get a 'Something Nasty' error message when I try to ssh into the coprocessor

This means you connected to a different device on the same address (probably another PhotonVision coprocessor). Remove the saved key, then connect again:

```bash
ssh-keygen -R photonvision.local
```

If you connected by IP address, use that address instead. To stop this from happening, give each coprocessor its own hostname.

## I don't get any data in the robot code

- Check that PhotonVision and PhotonLib are the same version.
- Check that the team number in PhotonVision's settings is `401`.
- Check that the camera name in the code matches the name in PhotonVision exactly.

## Something else is wrong

Look at the [troubleshooting section of PhotonVision docs](https://docs.photonvision.org/en/latest/docs/troubleshooting/common-errors.html).
