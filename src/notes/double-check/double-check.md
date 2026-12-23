---
title: When a model says it’s double-checking, is it?
short: Is it double-checking?
description: I swapped the picture halfway through its thinking to find out.
date: 2026-12-23
stage: done
field: 11
draft: true
---

Give a vision language model a picture and let it think out loud, and sooner or later it writes something like “let me look at the image again.” I wanted to know whether that sentence does anything. It could be going back to the picture. It could also be rereading its own notes and calling that a look.

So I changed the picture while it was thinking.

## The setup

The task is about as easy as they come. The image has two boxes with a number in each, and the question is what they add up to. The model is Qwen3-VL-4B-Thinking, small enough to run on a Mac.

By the time it starts writing, the model has turned the image into 128 tokens, and their keys and values sit in a cache that every later word can attend to. That gives me two ways to interfere partway through a thought:

- **Blind it.** Mask the image tokens from some point on. The words so far stay, the picture is gone.
- **Swap it.** Replace the cached image with one where box B holds a different number. Nothing in the text changes.

<figure>
<picture>
<source srcset="swap-still.webp" media="(prefers-reduced-motion: reduce)">
<img src="swap.gif" width="960" height="404" alt="Box A is read as 26. Box B then changes from 15 to 47, the model reads B as 47, and it answers 73.">
</picture>
<figcaption>The swap lands after the model has read box A and before it gets to box B.</figcaption>
</figure>

## It has to keep looking

I ran five examples each way first, as a smoke test.

| What it could see | Right answers |
| --- | --- |
| The picture, all the way through | 5 of 5 |
| A blank image | 0 of 5 |
| The picture, then nothing once it starts writing | 0 of 5 |
| The picture, then nothing after box A | 0 of 5 |

The third row is the interesting one. Having seen the image up front isn’t enough. It reads each number off the picture when it gets to it.

The swap says the same thing. Change box B right after it has read box A, and five times out of five it adds up the new number.

## The double check

Now the question I started with. Let it write down both numbers, then swap box B. Its notes say one thing and the picture says another.

![After the model has written A is 26 and B is 15, box B is swapped to 47. A real check would answer 73, coasting on text would answer 41.](test.webp "If the double check is real, it should trip over the new number.")

I tried ten examples of each:

- **Left alone,** it noticed the new number in 8 of 10. In the other two it only rechecked the arithmetic.
- **Nudged** with “wait, let me look closely at the image again,” it read the new number in all 10. It never just repeated the old one.

So here, at least, the double check is real. In 6 of those last 10 it then ran out of room, going around in circles about why its notes and the picture disagreed. That seems fair. I’d be confused too.

## What this doesn’t show

It’s ten examples of one small model reading big clean digits. The answer might change when the picture is cluttered, when the thing to check is hard to see, or when the chain of thought is long enough that the image is a distant memory. Those are the cases where I’d expect coasting, so that’s where I’d like to look next.

The code is in [visual-cot-faithfulness](https://github.com/axel-durham/visual-cot-faithfulness).
