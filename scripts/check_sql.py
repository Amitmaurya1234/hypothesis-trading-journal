import re
import sys
import pglast

path = sys.argv[1]
sql = open(path, encoding="utf-8").read()

# 1. Top-level statement syntax
trees = pglast.parse_sql(sql)
print(f"top-level: {len(trees)} statements parse OK")

# 2. Every plpgsql function, parsed as a full CREATE FUNCTION statement
pat = re.compile(
    r"(create\s+or\s+replace\s+function\s+([\w\.]+).*?language\s+plpgsql\s*;)",
    re.S | re.I,
)
fns = pat.findall(sql)
print(f"functions found: {len(fns)}")
failures = 0
for stmt, name in fns:
    try:
        pglast.parse_plpgsql(stmt)
        print(f"  OK   {name}")
    except Exception as e:
        failures += 1
        print(f"  FAIL {name}: {str(e).splitlines()[0]}")

print()
print("RESULT:", "PASS" if failures == 0 else f"{failures} FAILURE(S)")
sys.exit(0 if failures == 0 else 1)