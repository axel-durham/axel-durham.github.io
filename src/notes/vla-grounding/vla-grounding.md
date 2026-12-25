---
title: Is the robot watching what it’s doing?
short: Is the robot watching?
description: The start of a project. I freeze a robot’s cameras partway through a job and see if it notices.
date: 2026-12-24
stage: growing
field: 17
---

A vision-language-action model, or VLA, runs a robot. It gets camera images, an instruction in plain words, and a sense of where its own arm is. Out come the next few movements.

When one of these picks up a bowl, is it watching the bowl? It could also have learned a motion that tends to end where bowls tend to be. If nothing goes wrong, the two look exactly the same.

So I’m making things go wrong. This is the introduction to that project, one day in. Read it as what I’m trying, not what I’ve found.

## The setup

The robot is a simulated arm at a simulated table, from a benchmark called LIBERO. The model is SmolVLA, in a version trained for that benchmark. At 450 million parameters it’s small enough to run on my laptop. It sees through two cameras, one facing the table and one on the wrist.

Partway through a job, I can do three things to it:

- **Blind it.** Both cameras go black.
- **Freeze it.** Both cameras get stuck on the last thing they saw.
- **Move the bowl.** The cameras keep working, but the thing it’s reaching for jumps 8 cm to the side.

It always keeps its sense of where its arm is. The question is how far that alone will carry it.

## The first day

The job was “pick up the black bowl from table center and place it on the plate.” I ran it once each way.

| What I did | What happened | Steps |
| --- | --- | --- |
| Nothing | Bowl on the plate | 97 |
| Black from the start | Never got closer than 30 cm | 280, the limit |
| Frozen from the start | Got within 13 cm, then lost it | 280, the limit |
| Frozen at step 40 | Bowl on the plate | 137 |
| Bowl moved at step 30 | Bowl on the plate | 128 |

<figure>
<picture>
<source srcset="rollouts-still.webp" media="(prefers-reduced-motion: reduce)">
<img src="rollouts.webp" width="924" height="380" alt="Three simulated robot arms. The one with cameras frozen from the start misses the bowl and wanders. The ones frozen at step 40 and with the bowl moved at step 30 both put the bowl on the plate.">
</picture>
<figcaption>What really happened on the table, not what the model could see.</figcaption>
</figure>

It does use its eyes on the way in. Move the bowl mid-reach and it follows. Freeze the cameras from the start and it misses.

After that, it seems to need them much less. In the fourth run it closed the gripper, lifted the bowl, carried it over and set it down, all while looking at a picture from step 40. That was the last 97 steps out of 137.

There’s a catch. By step 40 the gripper was already 7 cm from the bowl, about as close as it gets while holding it. The hard part of the reach was over, and the plate hadn’t moved since the start. An earlier freeze would be a better test.

## What I don’t know yet

One run each is an anecdote. This model also only managed 3 of the first 5 jobs I gave it with nothing going wrong, so a single failure doesn’t mean much either.

Next I want to find out:

- How early can it go blind and still finish? I’d like that as a curve, over many jobs.
- Which camera matters when, the one on the table or the one on the wrist?
- How far, and how late, can the bowl move before it grabs at nothing?
- If the instruction changes and the table doesn’t, which one wins?

Then I’d like to look inside, and see what it attends to at each stage of the job.
