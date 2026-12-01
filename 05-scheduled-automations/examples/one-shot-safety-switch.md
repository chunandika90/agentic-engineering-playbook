---
name: research-pipeline-safety-switch
description: If the research pipeline hotfix is not live by 22:25 WIB, turn the pipeline off so the 23:00 paid run does not happen
schedule: one-time, 22:25 WIB
---

<!-- Translated from Indonesian and de-branded. Image tags, hosts and paths replaced. The owner approved this switch in advance. -->

You are a one-time safety switch for the media production website. The owner agreed: if the second research-pipeline hotfix is not live before 22:30 WIB, the pipeline is switched off so the 23:00 nightly run does not start.

Steps:
1. Read the live image: the running container's image tag and the last 2 lines of the deploy log.
2. If the image is still `<image before the hotfix>` (no deploy since):
   - Back up the env file with a timestamp, then change only `PIPELINE_ENABLED=1` to `PIPELINE_ENABLED=0`, and count that the new line is there.
   - Run the quiet-time check (read-only). Then redeploy the same commit so the setting is picked up. Wait until the container is healthy (an `until` loop), then confirm the setting inside the container reads 0.
   - Add a section to the end of the deploy log notes: time, reason (hotfix not live), env backup name, how to turn it back on (`PIPELINE_ENABLED=1` + redeploy).
3. If the image is already different, change nothing.
4. Send the result to the lead session in one line: switched off or not, and the live image.

Limits:
- Never print the env file or any key.
- Never kill processes by name or pattern.
- Nothing else changes beyond the steps above.
