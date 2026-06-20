# Injection (SQL, command, template, path, XSS, deserialization)

User input reaching a dangerous sink without neutralization. The user wants the
small ones caught, not just the obvious string-concat, so trace every query, every
exec, every render, including the ones that look safe because an ORM is involved.

## SQL / NoSQL injection

- **Raw string interpolation into SQL.** `db.query("select * from users where id = " + id)`,
  f-strings, template literals, `.raw()`, `.unsafe()`.
- **Subtle ORM cases (do not assume the ORM saves you):**
  - Raw fragments inside an ORM: `.whereRaw`, `.orderByRaw`, Sequelize `literal()`,
    Prisma `$queryRawUnsafe`, Knex `.raw` with interpolation.
  - User-controlled column or table names (ORMs parameterize values, not identifiers).
  - User-controlled `ORDER BY` / `LIMIT` / direction, which most ORMs do not escape.
  - Operator injection in NoSQL: a JSON body `{ "password": { "$ne": null } }` reaching
    a Mongo query, or `$where` with user input.
- Trace each query site (per_query fan-out) from the param to the query. If the value
  is bound as a parameter (`$1`, `?`, named bind), it is safe; say so. If it is
  concatenated or passed to a Raw API, it is the finding.

## Command injection

- `child_process.exec`, `execSync`, bare `exec(` in JS with interpolated input.
- Python `os.system`, `subprocess(..., shell=True)`.
- Go `exec.Command("sh"/"bash", "-c", ...)` with user input.
- Fix: pass an argument array, no shell (`execFile`, `subprocess.run([...])`,
  `exec.Command("ping", "-c", "1", host)`).

## Template / path / LDAP

- **Template injection:** user input into a server-side template (Jinja2, ERB,
  Handlebars) that is rendered, not escaped.
- **Path traversal:** file path built from user input without normalization
  (`../../etc/passwd`). Check `filepath.Clean` / containment checks are present.
- **LDAP:** user input concatenated into a directory filter.

## XSS (the client-side injection)

Sinks that render HTML from untrusted data: React `dangerouslySetInnerHTML`, Vue
`v-html`, Angular `[innerHTML]`, raw `.innerHTML`/`.outerHTML`/`insertAdjacentHTML`,
`document.write`, Rails `html_safe`/`raw`, Django `|safe`/`mark_safe`. Untrusted =
user content OR LLM output. Fix: render as text, or sanitize with DOMPurify.

## Unsafe deserialization

- Python `pickle.load(s)`, `yaml.load` without `SafeLoader`, `marshal.loads`,
  `shelve.open`, `joblib.load`, `pandas.read_pickle`, `torch.load(weights_only=False)`.
- Stdlib XML parsers (XXE / billion-laughs): use `defusedxml`.
- `eval`, `new Function`, JS-eval of fetched/LLM content.
- Fix: JSON or a schema-validated deserializer that constructs only declared types.

## Tracing it honestly

A sink alone is not a finding; a sink reached by untrusted input is. If the input is
a hardcoded constant or already validated upstream, it is safe, say so. If you cannot
tell whether the value is user-controlled, it is `possible`, not `confirmed`, and you
state what you could not trace.

## False positive guard

- Parameterized queries are safe even if they look like string building. Confirm the
  driver binds the value before flagging.
- `exec`/`eval` as a method call (`model.eval()`, `redis.eval()`) is not the JS/Python
  builtin. Check the receiver.
- innerHTML with a hardcoded constant and zero user input is not XSS.
- Test fixtures and example/doc files are not production sinks; note them, do not
  flag at production severity.
