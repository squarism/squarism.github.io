---
title: "Elevator Sim update"
description: "Blog post about elevator sim update"
date: 2009-06-21T00:00:00.000Z
author: "SQUARISM"
draft: false
tags: ["blog"]
kind: build
excerpt: "Progress on the elevator simulator: cars and doors work, passengers don't yet."
---

![elevator_sim_2](/uploads/2009/06/elevator_sim_2.png "elevator_sim_2")
Quick update about [the elevator sim post](/posts/elevator-sim-wip/). Currently the cars are animating fine. IE: you press 3 and car #1 goes to floor three, stops, opens the door and waits. If you press 1, the car closes the door, moves to floor 1 and opens the door. The building controller is aware of the care state as evidenced by the little labels you see.

The person sprite (on that line there) is currently a placeholder. He paths over to wait for the elevator but I don't have the "AI" done for him to wait.

This has lost a bit of traction since I've been cranking on the iPhone class.
