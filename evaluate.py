"""Run the real Future AGI local SDK on fresh output from the JS reviewer."""
import json, os, subprocess, sys
from pathlib import Path
from importlib.metadata import version

os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
from fi.evals import evaluate

root = Path(__file__).resolve().parent
cases = json.loads(subprocess.check_output(["node", "cases.js"], cwd=root))
checks = []
for case in cases:
    for field, expected in case["expected"].items():
        observed = case["actual"][field]
        score = evaluate("equals", engine="local", output=observed, expected_output=expected)
        if score.error or score.score is None:
            raise RuntimeError(score.error or "No evaluation score")
        checks.append(dict(case=case["name"], field=field, expected=expected, actual=observed, score=score.score))
        if score.score != 1:
            print("Mismatch", case["name"], field, "wanted", expected, "got", observed)
passed = sum(c["score"] == 1 for c in checks)
report = dict(sdk="ai-evaluation", version=version("ai-evaluation"), metric="equals", engine="local",
              cases=len(cases), passed=passed, total=len(checks), checks=checks)
out = root / "evidence" / "latest.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
print(f"Future AGI local evaluator | {passed}/{len(checks)} checks | {len(cases)} synthetic cases")
print("See evidence/latest.json")
sys.exit(int(passed != len(checks)))
