<!-- De-branded runbook. App names, hosts, paths and image names replaced. Not the scripts themselves. -->

# Release runbook (lead session)

## Before the window

Each lane sends the lead one message per finished branch, at most 5 lines:

```
hash: <commit>
what: <one line, with the request id>
tests: unit <pass>/<fail>, parse OK, node --check OK
env/migrations: none
not checked: phone width (desktop-only rule)
```

The lane has already run the stale-branch check on that hash. If it printed `REFUSED` (the hash does not contain the live commit), the lane rebases on the `live-a` tag and runs it again.

## In the window (12:00 or 21:00 WIB)

1. Merge the ready hashes into one candidate branch in a fresh worktree.
2. Run the release script on the candidate:

   ```bash
   bash deploy/release.sh app-a <candidate>
   ```

   It runs, in order: stale-branch check → clean worktree + `npm ci` → unit tests → deploy check (page parse, `node --check`, requires, env names vs server, production routes, live commit inside) → quiet-time check. Exit 0 = all passed and quiet; 1 = something failed or users are active; 2 = a check could not run.
3. Call the release checker agent if the candidate merges several lanes, has a database change, or the script printed a WARN.
4. If the script says `BUSY`: wait for running renders to finish, or ask the owner to tell users the deploy minute. Never deploy while an MCP video is at first frame or finishing.
5. Run the deploy command the script printed:

   ```bash
   ssh <vps> 'app-deploy 1a2b3c4'
   ```

6. When the container is healthy, move the live tag and push it:

   ```bash
   git tag -f -a live-a 1a2b3c4 -m 'Live in prod' && git push -f origin live-a
   ```

7. Start the release checker for the after-deploy check (served page parses, app log, 5xx count).
8. Tell the other live sessions: commit, what changed, rollback command. Set the request rows to `live` with the image tag. Archive sessions whose work is now live.

## Rollback

Code only, data stays:

```bash
ssh <vps> 'app-deploy --rollback'          # one step back
ssh <vps> 'app-deploy <commit-from-table>' # a named rollback point
```

If the rollback table marks the point as not database-safe, stop: a database restore needs the owner's yes, because data after the backup point is lost. The ops agent prepares the restore script.

## Never

- Never call the deploy tool's status flag (it alerts the owner).
- Never print env values; names only.
- Never kill processes by name or pattern on a shared machine; stop only the PID you started.
- Never run tests against production.
