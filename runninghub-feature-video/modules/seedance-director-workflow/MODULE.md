---
name: seedance-director-workflow
description: Coordinate cinematic-director, performance and continuity specialists, and sd25-pe to plan or refine Seedance 2.5 scenes and professional video prompts. Use for combined direction, natural acting, motivated light, clean cuts, and reference continuity; preserve whether the user wants a script, shot plan, diagnosis, or final prompt.
---

# Seedance Director Workflow

Use the bundled specialists as a sequence of decisions, not as several independent prompt writers. Match the user's requested deliverable and production complexity.

## Specialists

- [cinematic-director](../cinematic-director/MODULE.md): story function, staging, framing, shot transitions, lighting design and continuity. Load only references relevant to the task.
- [higgsfield-acting](../higgsfield-acting/MODULE.md): optional performance pass for character shots that need natural behavior or a specific emotional change.
- [lighting-continuity-design](../lighting-continuity-design/MODULE.md): optional cross-shot check of source direction, softness, shadow density, exposure, material response and color.
- [continuity-editing-axis-match](../continuity-editing-axis-match/MODULE.md): optional check of eyelines, camera side, screen direction, action state and cut continuity.
- [sd25-pe](../sd25-pe/MODULE.md): final task routing, material bindings, generation/edit/extension boundaries, and submission-ready Seedance 2.5 prompt construction.

## Plan before compiling

1. Extract the user's story, references, existing footage, desired changes and current deliverable. Preserve approved footage and story beats. Do not infer an unseen video's actual final frame from a previous prompt; distinguish the intended boundary from an observed one. For a continuation, inspect the available clip or end frame before asserting its state.
2. Use cinematic-director for the decisions this request needs. Each shot should have a purpose, readable start and end state, a primary action, camera behavior, motivated lighting and a cut relationship to its neighbors. A static camera is valid. Prefer the user's simplicity and generation budget over decorative shot variety.
3. For acting, describe what attracts attention, the response, and a small observable change. Use the acting specialist selectively; do not turn a quiet portrait into a confrontation, invent a partner, or impose a lengthy character profile. Match facial detail to the shot scale. Avoid repeated blinking, pupil instructions, or simultaneous facial/body cues without a story reason.
4. Check lighting and cuts only where they matter. Track stable physical anchors such as the window, chair, prop and character facing. Derive each camera-relative light description from the same physical source. Seasonal/time changes can intentionally change color and contrast; preserve the room and explain that transition instead of forcing identical lighting across seasons.
5. For a final Seedance prompt, load sd25-pe and compile the agreed decisions once. If the user requests only script work, a shot plan or research, stop at that deliverable and do not emit a generation prompt.

## Resolve disagreements

- User intent, supplied references and approved material determine the story and scope. Skill defaults must not silently rewrite them.
- For model-specific syntax, task boundaries and parameter handling, use sd25-pe plus current official documentation. The other skills supply directing methods, not authority over Seedance 2.5 limits or product features.
- A short single-shot default in a director skill is a stability heuristic, not a model duration limit. A single generation may contain several shots; apply the primary-action and camera budget per shot, not as a ban on multi-shot generation.
- Treat eye light as an illumination decision, and eye behavior as performance. A catchlight alone does not provide a character with attention or intent.
- Preserve the upstream reference inventory and dependencies, but do not concatenate their full templates, fixed identity paragraphs, generic negative packs, camera catalogs or mandatory emotional beats into the final prompt. Select only instructions that protect the actual scene.
- Keep generation settings separate from prompt prose. Preserve time segments and asset labels explicitly supplied by the user; otherwise follow sd25-pe's event/stage strategy rather than manufacturing time slices from a duration alone.
- Named director-style overlays are optional and require the user's request or a clear creative reason. Preserve the project's own visual language by default.

## Delivery and review

Return the requested artifact in the user's language, at the requested level of detail. For prompts, retain exact interface reference labels, explicit asset roles, speech/voiceover distinctions, observable actions and minimal relevant continuity requirements. Keep planning notes internal unless the user wants rationale or review.

Distinguish improvements in prompt specificity from proven improvements in rendered results. Actual control and performance need output review; do not claim fewer retries or exact timing without evidence. If diagnosing a failure, identify and repair the relevant shot or constraint rather than indiscriminately adding more instructions.
