---
title: What does a vision language model look at?
short: What does a VLM look at?
description: A picture goes in as a grid of little squares. How much fits through?
date: 2026-12-20
stage: growing
field: 23
draft: true
scripts: [figures/patch-grid.js]
---

When I look at a photo, I look around. Many vision language models don’t get to. The picture is cut into squares first, and that grid is what the model has to work with.

## A picture becomes a sentence

Say the image is 336 pixels on a side and each square is 14. That’s 24 squares across and 24 down. Each one becomes a vector, the vectors get lined up, and the language model reads them as if they were words sitting in front of my question.

```python
side = 336 // 14    # 24 squares
tokens = side ** 2  # 576
```

In general an $H \times W$ image cut into squares of $p$ pixels costs

$$
N = \frac{H}{p} \cdot \frac{W}{p}
$$

tokens, whatever is in it. Blank sky gets as many as a face.

<figure>
<patch-grid></patch-grid>
<figcaption>The white speck is a house, ten pixels wide. Change the square size and see how many squares it gets.</figcaption>
</figure>

## Small things fall through

At 14 pixels a square, the house gets one square and shares it with whatever is around it. At 8 it gets four. That isn’t always fatal, and newer models cut bigger images into more squares or take several crops. But it makes me trust a confident answer about something tiny a bit less.

## What I still don’t know

How much of one square survives to the last layer? I’d like to blank them out one at a time and see when the answer changes.
