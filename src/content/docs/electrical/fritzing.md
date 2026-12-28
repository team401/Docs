---
title: "Fritzing"
description: Draw robot wiring diagrams with Fritzing.
---

Team 401 uses [Fritzing](https://fritzing.org/) to draw robot wiring diagrams that show the parts and connections in our control system. Our finished diagrams are in the [Robot-Schematics repository](https://github.com/team401/Robot-Schematics). Look at last year's before you start a new one.

## Getting Started

### Getting Fritzing

Fritzing install files for Windows, Mac, and Linux are available in the team leadership drive. Ask a subteam lead or coach if you need help getting access to them.

### Downloading Parts

Team 401 has made some of its own parts over the past few years, which can be found and downloaded from the [team's GitHub](https://github.com/team401/FRC-Fritzing-Parts). You can also find some of the more common FRC parts at this [GitHub repo from another FRC mentor](https://github.com/AronRubin/FRCFritzingParts). Save the parts to any folder you like, but don't move them afterward, or Fritzing won't be able to find them.

### Sketch Setup

Click the "New Sketch Button" to create a new sketch. You can also click "File", then "New Sketch" from the dropdown menu or press "Ctrl + N" on your keyboard.

![Fritzing New Sketch](./images/fritzingNewSketch.png)

The new sketch will open into the "Breadboard" tab, where you will be doing most of your work for schematics. The "Schematics" tab will show the underlying circuitry of whatever component you're working with and will not be used in our case.

![Fritzing Fresh Sketch](./images/fritzingFreshSketch.png)

## Fritzing Electrical Basics

### Loading Parts into Fritzing

In order to place a part from either the 401 Parts or from another source, simply download the Fritzing Parts Files, either a .fzp or a .fzpz filetype, to the folder of your choice. Then open the part with Fritzing from your file explorer to load it into your bin.

![Import Parts](./images/fritzingImportFileSys.png)

Alternatively, open it in the editor by either pressing "Ctrl + O" on your keyboard, or clicking "File" in the top left corner and then clicking "Open" in the dropdown menu. Then select the part you would like to import.

![Import GUI](./images/fritzingImportGUI.png)

After loading a part into Fritzing, you can find it in the "My Parts" bin, which is marked as "MINE" on the scrollbar for the "Parts" menu. If you want to create a new bin, simply left click on the "Parts" menu.

### Placing, Moving, and Deleting Parts

To place a part into the Breadboard section, simply drag it from the "Parts" section on the right side of the screen once it has been loaded into Fritzing.  

![Place Part](/images/fritzingPlacePart.gif)

To move parts around simply left click on them with your mouse and drag them to your desired location. You can also select a part with the mouse and change its x and y coordinates in the "Inspector" menu, which can be found in the lower half of the right side of the screen.

![Move Part](/images/fritzingMovePart.gif)

To delete parts, simply left click on the part and press the "Delete" key on your keyboard. Alternatively, you can right click on the part and select "Delete" in the dropdown menu.

## Fritzing Tips and Tricks

Straight wires look good, but it's often hard to have that happen with freehand dragging in Fritzing. Instead, you can hold down the "Shift" key on your keyboard, restricting your wires to only bend at angles that are a multiple of 45° (0°, 45°, 90°, etc.). If instead you want to make a wire curve, attach it to its final location (where you want to wire it to), and then while holding down "Ctrl" on your keyboard drag the wire. This will cause the wire to curve to where your cursor drags.

![Straight Bend](./images/fritzingStraightBend.png)

You can enable, disable, or alter the size and properties of the grid by clicking "View" on the top of the screen. Then you can disable objects snapping to the grid by clicking the "Align to Grid" option. To change the size of the grid, click "Set Grid Size...", which opens a window where you can set the desired size.

![Grid Properties](./images/fritzingGridProperties.png)
