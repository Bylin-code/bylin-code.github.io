---
layout: project
collaboration: "Team"
project_type: "Personal Project"
gallery_style: split
gallery_count: 6
gallery_flip: false
title: "CERAS HUMANOID ARMS"
description: "Two custom seven-joint arms, the first step toward a music-playing humanoid, with every link sized from loads in a dynamics simulator I built."
date: 2026-12-11
featured: true
display: true
role: "President & Founder — CERAS Humanoid Robotics Club"
contributions: ["Mechanical design", "Software development", "Leadership"]
skills: "Engineering management, MuJoCo, Python, Dynamics simulation, FEA, CAD, Actuator selection, Linkage design, ROS 2, Web development, Git workflow design"
thumbnail: "/assets/images/my-projects/ceras-humanoid-arms/thumbnail.jpg"
gallery:
  - image: "/assets/images/my-projects/ceras-humanoid-arms/arms-on-stand.jpg"
    caption: "Both custom arms on their shared stand, with RobStride actuators in yellow"
  - image: "/assets/images/my-projects/ceras-humanoid-arms/link-fea.jpg"
    caption: "FEA on a link between two actuators, using load cases from Load Lab"
  - image: "/assets/images/my-projects/ceras-humanoid-arms/load-lab-runner.jpg"
    caption: "Load Lab's Runner tab during a free-motion test with a 5 kg payload"
  - image: "/assets/images/my-projects/ceras-humanoid-arms/sim-to-real-openarm.jpg"
    caption: "Running our MuJoCo control code on physical OpenArm arms"
  - image: "/assets/images/my-projects/ceras-humanoid-arms/midi-drummer-sim.jpg"
    caption: "The MIDI drummer demo on the OpenArm model in simulation, with target notes (yellow) and actual hits (green)"
  - image: "/assets/images/my-projects/ceras-humanoid-arms/exec-team-picnic.jpg"
    caption: "The CERAS exec team taking a break by Lake Michigan"
---
"The most important thing a robot can build is trust." That's the idea behind CERAS, the Northwestern robotics club I founded. After [PULSE](/projects/pulse/), our six-armed drummer, we set out to build something bigger: a full humanoid that makes music *with* people. Drumming is the first demo because it takes real dexterity, and playing music together depends on constant back-and-forth between the players.

We started with the arms. They're two seven-joint arms driven by RobStride actuators, designed from scratch after studying OpenArm, Asimov, and K-Scale Labs. The wrist uses a pulley drive so its two pivot axes meet at one point, like a human wrist. Every link was sized with FEA against loads we can trace back to a simulated motion. The CAD is finished and the parts are out for CNC machining.

### Load Lab: where the FEA numbers come from

I started Load Lab and wrote most of it. It simulates the arm in MuJoCo and records the force and moment at every joint interface, on every physics step, in each link's own frame. It searches for worst-case loads in three ways:

- **Free motion:** random pose-to-pose moves, pushed to the fastest speed that still tracks within 5°. Moves that self-collide or lose tracking are rejected, so impossible motions don't inflate the loads.
- **Restrained:** the tool tip is welded in place while every motor runs at full positive, zero, or full negative torque, in every combination.
- **Static bounds:** the worst gravity pose, and a blocked tip with the motors at peak torque.

For any link, it exports a ready-to-run FEA setup and checks that the forces and moments balance. A web dashboard runs the tests and lets you click any peak load to replay the motion that caused it. One run with a 5 kg payload kept 314 of 1,000 trials and recorded 643,860 physics samples at the first link. My teammate Jake built the campaign search and the static load cases.

### Mechanical

- **Design process:** helped set up the arms' design pipeline, from requirements and actuator sizing through dynamics simulation to FEA, so design decisions trace back to numbers.
- **Actuators:** led actuator selection across all seven joints, settling on RobStride 03, 06, and 00 units.
- **Linkages:** shaped the overall linkage design and designed about a third of the links myself in CAD.
- **FEA:** ran FEA on the links myself, applying Load Lab's load cases at each joint interface, then reshaped them to remove material wherever stress was low. I worked through this optimization with the hardware team on every link in both arms.

### Software direction

- **Repo structure:** designed the GitHub repo structure so the software subteams could build in parallel on one shared codebase.
- **Stack:** set the direction with our software leads: one ROS 2 interface shared by MuJoCo and the CAN hardware, IK with collision-aware planning, and learning pipelines.
- **Sim-to-real:** wrote the first sim-to-real bridge, so our MuJoCo control code runs on physical OpenArm arms over CAN, then fixed the arm flags and gravity settings and confirmed them on hardware. I also built the first drum collision setup and live drum demo in simulation.
- **Demo:** our MIDI drummer reads a song, plans every hit, and plays it in simulation with full contact physics. On our test clip it hit every note on the right drum (F1 score of 1.0), with most hits within 5 ms of the target. Next, it has to match how hard each note is struck.

### Running the club

CERAS has 70 members and about 25 regular contributors. This fall I spent about 20 hours a week running exec and general meetings, leading marketing and outreach, and launching our official merch and website.

[CERAS website →](https://ceras-hrc.github.io/website/)

[Load Lab on GitHub →](https://github.com/CERAS-HRC/openarm-dynamics-sim)

[Shared arm codebase on GitHub →](https://github.com/CERAS-HRC/openarm-dev)

Next up: the CNC parts arrive, and the arms finally get to meet a real drum kit.
