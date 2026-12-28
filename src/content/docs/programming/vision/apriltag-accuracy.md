---
title: "What Affects AprilTag Accuracy?"
description: What we have learned about getting accurate AprilTag poses.
---

Strangely, there don't seem to be very comprehensive resources on the factors influencing the accuracy of an AprilTag pose. Here's some information we've been able to accumulate on the topic.

_**Future documenters: Just because this page has many words in it does not mean it's done. This page is based on one senior's experience. It's a starting point, so test it yourself.**_

## Number of Tags

We recommend using multi-tag estimates that are calculated on the coprocessor. Turn on **Do Multi-Target Estimation** in the pipeline's settings in PhotonVision. [PNP](https://en.wikipedia.org/wiki/Perspective-n-Point) is an algorithm that takes a set of points in screen-space with known real-world location and extrapolates the location of the camera. This algorithm gets more accurate with more points. _**We recommend rejecting single-tag camera measurements, as PNP fails to produce consistent results with only four points.**_ Coppercore accepts single-tag measurements that aren't too ambiguous, so lower `maxSingleTagAmbiguity` if they cause trouble. To learn more about this effect, read about [pose ambiguity](https://docs.wpilib.org/en/stable/docs/software/vision-processing/apriltag/apriltag-intro.html#d-to-3d-ambiguity) on WPIlib Docs.

## Distance

The accuracy of an AprilTag measurement is inversely proportional to the average distance of the tags from the camera. We don't have a standardized mechanism for gauging accuracy based on distance, but it is recommended to test heavily, especially in auto.

## Angle

Unlike distance, the average angle of an AprilTag measurement produces unreliable results both when it is too big and too small. We recommend gating the maximum average tag angle at between 60° and 100°, and adjusting the minimum angle based on the tag layout of the field. A minimum angle is often less necessary than a maximum angle as it produces less detrimental variations.

## Calibration

While the average tag distance and angle will always cause inaccuracies eventually, they tend to exacerbate poor camera calibrations. See [Calibrate each camera](/programming/vision/camera-setup/#calibrate-each-camera) for how we do it.

If two cameras are identical, a _finals-match-in-four-minutes_ calibration solution might include copying the calibration data from one camera to another. This sort of works, but can introduce inaccuracies. If time allows, calibrate every camera individually and be sure to back up the `json` file in a memorable location.
