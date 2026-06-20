# Access Control

The modal failure in vibe-coded apps. Three of the four breaches in REDDIT.md were
access-control: self-promote to admin on a crypto exchange, privilege escalation to
a free $5k tier on a Supabase SaaS, public storage leaking private uploads. This is
where you look first and hardest.

## Milestone zero: the route + ownership map

Before judging any access-control bug, build the map. The `map.route-ownership`
check produces it and every per-route fan-out consumes it.

For each route, record:
- **Method + path** (GET /api/orders/:id).
- **Auth boundary**: is there middleware that requires a logged-in user? Where?
  Does it default to deny, or does an unprotected route just fall through to allow?
- **Resource returned**: what table/object does it read or write?
- **Owner field**: what column ties that resource to a user (user_id, owner_id,
  account_id)? Is the query constrained to the authenticated user's id, or does it
  trust the id in the request?
- **Identity source**: where does the code decide who the caller is (session,
  verified JWT claim, or, the bug, a header or body field the client sets)?

The map is the difference between guessing and knowing. An IDOR is precisely: a
route returns a resource whose owner field is not bound to the verified identity.

## What to look for

### IDOR / broken object-level access
- A route takes an id from the request (`params.id`, `req.params.id`,
  `request.args.get`, `params[:id]`) and reads the resource by that id alone,
  with no `where owner = current_user` constraint.
- Test mentally: as user A, change the id to user B's. Does anything stop you?
- Supabase: a table read from the client with row-level security (RLS) off, or a
  policy of `true`, is IDOR by default. Check the policies, not just the app code.

### Missing authentication
- Route definitions with `skip_before_action`, `skip_authorization`, `public`,
  `no_auth`, or simply no auth middleware in the chain.
- Admin routes reachable without an admin check.

### Privilege escalation
- A user can write their own role/permission/tier field (PATCH /api/users/me with
  `{ "role": "admin" }` and the server trusts it).
- Horizontal: act as another user. Vertical: gain admin from a normal account.
- The crypto-exchange and the $5k-tier breaches were both this.

### Object-level vs function-level
- Object-level: can I touch a record that is not mine? (IDOR)
- Function-level: can I call an action my role should not allow? (admin endpoint)

## Tracing it honestly

Follow the request: entry (route) to identity decision to the query's owner
constraint. If the owner constraint is missing or uses a client-supplied value,
that is the finding. Quote the exact line. If the check exists in middleware you
did not read, say so and lower confidence rather than claim a bug you did not trace.

## Autofix shape

Add the server-side ownership check: constrain the query to the verified identity
(`where owner_id = session.user.id`), or add the authorization guard before the
action. For Supabase, the fix is an RLS policy; only autofix it if policies live in
a migration file, otherwise flag with the exact policy to add. A security PR opens
ONLY if a reproduction shows the access closed and the build/tests still pass.

## False positive guard

- The ownership check may live in middleware, a base controller, a policy object,
  or an RLS policy you have not read. Look there before reporting. If you cannot
  confirm its absence, this is `possible`, not `confirmed`.
- A route that returns only the caller's own data by design (e.g. `/api/me`) is not
  IDOR.
- Public-by-design resources (a published blog post) are not IDOR. Confirm the data
  is meant to be private before flagging.
