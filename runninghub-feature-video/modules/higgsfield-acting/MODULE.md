---
name: higgsfield-acting
description: Refine natural gaze, reactions, breathing, posture and emotional beats for AI video character shots. Uses the bundled upstream Higgsfield Acting Director as a performance specialist within Seedance 2.5 directing workflows, without taking over camera, light or model parameters.
---

# Natural Performance Specialist

Read the [upstream Higgsfield Acting Director](acting-director.md) for behavior, attention, listening and reaction methods relevant to the requested scene.

Use the bundled performance reference. For any adjacent discipline, follow the [module guide](../CATALOG.md).

## Adaptation for combined Seedance work

- Contribute character performance only. Preserve the approved story, camera, wardrobe, light, audio role and reference mapping. Use [seedance-director-workflow](../seedance-director-workflow/MODULE.md) when the user wants combined direction and prompt construction.
- Match the scale of the request. Quiet observational scenes need a small response to a visible or audible stimulus, not a new conflict, partner, obligatory 2–4 beat reversal, tic, elaborate biography or 150–220-word profile. Build a profile only when it helps a recurring character or the user asks for one.
- Give gaze a target and movement a reason. Use only a few readable cues; leave natural blinking and breathing to the model unless a specific beat calls for control. Do not prescribe FACS codes, pupil movements or physiological frequencies as universal requirements.
- Preserve the user's character ages and identities; upstream platform-specific heuristics must not silently remove or alter them. Treat commercial platform and model-control claims as unverified until checked against current official sources.
- Hand off selected performance decisions to [sd25-pe](../sd25-pe/MODULE.md) for final Seedance 2.5 prompt syntax. Do not merge a second complete prompt into an existing one.

## Provenance

Upstream: `OSideMedia/higgsfield-ai-prompt-skill`, commit `6a6a5dd105d285782dd6992692be4d8b3825ca13`, acting module v1.3.0 (MIT, bundled with edited cross-references). This file is a local coordination adapter, not an official ByteDance or Higgsfield skill.
