---
title: "Setting up a Coprocessor"
description: Install Ubuntu Server and PhotonVision on a mini PC.
---

The coprocessor is a mini PC on the robot that runs PhotonVision. New ones usually come with Windows, so we replace it with Ubuntu Server.

## What you need

- The coprocessor and its power supply
- A USB drive, 4 GB or larger. Everything on it will be erased
- A USB keyboard
- A monitor. The TrigKey mini PCs we started using in fall 2025 work with our SnakeScreen touchscreen monitor. Use HDMI for the picture and USB-C for power
- A Wi-Fi network with internet access

## Install Ubuntu Server

1. Download Ubuntu Server from [ubuntu.com/download/server](https://ubuntu.com/download/server). Use the same version as our other coprocessors, which run 24.04 LTS.

2. Copy it to the USB drive with [Rufus](https://rufus.ie/) on Windows or [balenaEtcher](https://etcher.balena.io/) on a Mac.

3. Plug the USB drive into the coprocessor and restart it. Press the key for the boot menu, which is `Del` on a TrigKey, and boot from the USB drive.

4. Go through the installer with the default settings, except for these:

    - Choose the **minimized** install.
    - Set up Wi-Fi if the installer offers it. If you do, you can skip [Connect to Wi-Fi](#connect-to-wi-fi).
    - Install the **OpenSSH server**.
    - Set the hostname to match our others, such as `team401-photonvision1` or `team401-photonvision2`. Use `team401` as the username, and ask a lead or mentor for the password.

5. Put a label with the hostname and username on the coprocessor. Don't write the password on it.

## Connect to Wi-Fi

You need internet to install PhotonVision. Do this on the coprocessor with the keyboard and monitor.

1. Open a root shell. **Be careful**, because commands here can change anything without asking first.

   ```bash
   sudo su -
   ```

2. Find the name of the Wi-Fi interface. It starts with `wl`, such as `wlp88s0`. Names that start with `en` are wired Ethernet.

   ```bash
   ip link
   ```

3. The minimized install has no text editor, so create the settings file with `cat`:

   ```bash
   cat > /etc/netplan/20-wifi.yaml
   ```

   Type these lines, then press `Ctrl+D` on a new line. Replace `wlp88s0`, the network name and the password with yours, and keep the quotes.

   ```yaml
   network:
     version: 2
     wifis:
       wlp88s0:
         optional: true
         access-points:
           "network name":
             password: "network password"
         dhcp4: true
         dhcp6: false
   ```

4. Protect the file, because it has the password in it, then apply it:

   ```bash
   chmod 600 /etc/netplan/20-wifi.yaml
   netplan apply
   ```

5. Find the coprocessor's IP address. Look for `inet` under the Wi-Fi interface, such as `10.90.161.58`.

   ```bash
   ip addr
   ```

The [netplan docs](https://netplan.readthedocs.io/en/stable/netplan-yaml/) explain the other settings.

## Finish setting up Ubuntu

From here you can work from a laptop on the same network, so you can copy and paste. Use the address you just found:

```bash
ssh team401@10.90.161.58
```

1. Update everything, and install `ping` and a text editor:

   ```bash
   sudo apt update
   sudo apt upgrade
   sudo apt install iputils-ping nano vim
   ```

2. Show the IP address on the login screen, so you can find it later without signing in. Run `sudo nano /etc/issue` and change it to:

   ```text
   Ubuntu 24.04 LTS \n \l
   IP: \4
   ```

3. Restart with `sudo reboot`. It should start quickly and connect to the network without help.

## Install PhotonVision

These are PhotonVision's [steps for Debian-based computers](https://docs.photonvision.org/en/latest/docs/advanced-installation/sw_install/other-coprocessors.html). They install the latest version, so check that it [matches the robot code](#update-photonvision).

```bash
wget https://git.io/JJrEP -O install.sh
chmod +x install.sh
sudo ./install.sh
sudo reboot now
```

Choose the default answers. When it asks whether PhotonVision should manage the network settings, say **yes**.

## Set the robot address

The coprocessor needs an address that never changes when it's on the robot. PhotonVision manages the network, so set this in PhotonVision and not in netplan.

1. Plug the coprocessor into the robot's radio or network switch with an Ethernet cable, and turn on the robot.

2. Connect your laptop to the robot and open `http://photonvision.local:5800`. If that doesn't load, use the coprocessor's IP address instead.

3. In **Settings**, set the team number to `401`.

4. Change the IP setting to **Static**, and enter `10.4.1.11`. If the robot has a second coprocessor, give it a different address from `10.4.1.6` to `10.4.1.19`.

5. Give each coprocessor a different hostname, then save and restart the robot.

:::danger
Keep [DIP switches 1 and 2](/programming/hardware-setup/radio-programming/#wiring) off on the radio. They send power out of its Ethernet ports, which can destroy the coprocessor.
:::

## Change the BIOS settings

The coprocessor has to turn on by itself when the robot does. On a TrigKey:

1. Hold `Del` while it starts.
2. Open **Chipset**, then **PCH-IO Configuration**.
3. Set **State After G3** to **S0**, not S5.

We also change these for better performance:

- **Advanced > Power & Performance > CPU - Power Management Control > View/Configure Turbo Options:** turn **Energy Efficient Turbo** off.
- **Boot:** turn **Fast Boot** on.

Test it by unplugging the power and plugging it back in. It should start without anyone pressing the power button.

When everything works, [turn on overlayroot](/programming/vision/overlayroot/).

## Update PhotonVision

Use the version that matches PhotonLib in the robot code. For a 2026 robot, the last release is `v2026.3.4`.

1. If [overlayroot](/programming/vision/overlayroot/) is on, turn it off first. Otherwise, the update disappears when you restart.

2. Download the `.jar` file that ends in `linuxx64` from the [releases page](https://github.com/PhotonVision/photonvision/releases).

3. Copy it to the coprocessor. Put your version in place of `VERSION`:

   ```bash
   scp photonvision-VERSION-linuxx64.jar team401@10.4.1.11:~/
   ```

4. Sign in to the coprocessor, replace the old file and restart PhotonVision:

   ```bash
   ssh team401@10.4.1.11
   sudo mv photonvision-VERSION-linuxx64.jar /opt/photonvision/photonvision.jar
   sudo systemctl restart photonvision.service
   ```

5. Check the version in PhotonVision's settings, then turn overlayroot back on.

## If you can't reach it

Connect a keyboard and a monitor. Press `Enter` to see the login screen, which shows the IP address. If nothing appears, restart it with the monitor connected. For more, see [Common PhotonVision Problems](/programming/vision/photonvision-problems/).
