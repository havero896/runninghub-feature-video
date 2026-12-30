---
name: midjourney-v9-cinematic-prompts
description: Write or refine copy-ready Midjourney V9 still-image prompts for photoreal cinematic scenes, keyframes, and visual development. Use when the user asks for MJ V9 prompts, especially for camera perspective, scale, lighting, realistic textures, image references, or continuity across shots.
---

# Midjourney V9 cinematic prompts

## Compose the frame

- Preserve the user's approved scene, character, props, and style. State any useful assumption about aspect ratio or character appearance outside the prompt. Deliver one copy-ready prompt per requested frame.
- Choose one visible instant. Start with the subject and physically legible action. Follow with camera placement, near-to-far layout, environmental scale cues, motivated light, and a few tactile surfaces. Use a lens focal length as a visual cue when it clarifies the intended perspective.
- Give the camera a physical position. For example, place it on the porcelain rim with a fork tine filling one foreground edge and a miniature person in the middle distance. Use that visible geometry to convey scale. For live-action fantasy, describe natural material response, coherent lighting, and believable anatomy even when the premise is impossible.
- For matching cuts, decide which gesture, screen direction, shape, or object should persist between stills. Repeat stable appearance descriptors for recurring characters and update the costume explicitly. Put later action and edit notes outside the still-image prompt.
- Describe the visual target directly in the prompt language the user prefers. Keep the focal subject, action, and composition readable. For revisions, change the relevant phrases and preserve the parts the user approved.

## V9 parameters and references

- Append parameters after the image description. A starting suffix for grounded widescreen keyframes is `--v 9 --ar 16:9 --raw --s 60`. Adapt the aspect ratio and stylization to the brief. Raw reduces automatic styling, and a lower stylize value gives the description more influence. Consider `--thinking` for a complex spatial brief or when the initial prompt repeatedly misses the composition.
- On the website, select **Use for inspiration** after attaching a reference to guide content or composition. In Discord, put the image URL before the prompt. V9 supports `--iw` from 0 to 3, with 1 as the default. Use a cropped reference with a clear role. An inspiration image can influence the face and other content. Check the resulting frames for likeness and costume bleed.
- V9 has no Omni Reference or Character Reference parameter. A user who needs closer reuse of a character can try the official **Edit with prompt** workflow. Its current outputs use the V8.2 Edit Model, even with a V9 source. Flag the version change when offering that route.
- Check current official documentation for version-specific or recently changed parameters. Use the compatibility table for the selected version.

Sources checked 2026-12-11.

- [Versions and compatibility](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version)
- [Parameter List](https://docs.midjourney.com/hc/en-us/articles/32859204029709-Parameter-List)
- [Inspiration Images](https://docs.midjourney.com/hc/en-us/articles/32040250122381-Inspiration-Images)
- [Raw](https://docs.midjourney.com/hc/en-us/articles/32634113811853-Raw)
- [Stylize](https://docs.midjourney.com/hc/en-us/articles/32196176868109-Stylize)
