# tools/predeploy — فحص قبل الدمج (b38.147)

بيشتغل أوتوماتيك على كل PR (`.github/workflows/predeploy.yml`)، و`auto-merge` ما بيدمجش غير لما كل الفحوصات تنجح.

```
python3 tools/predeploy/static_checks.py            # ثواني: كاش، بيلد، STATE، أسرار/تليفونات، طبقات، safe-area، precache
PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 tools/predeploy/smoke.py   # ~1.5 دقيقة في Chromium
```

- شيل طبقة/بلوك مقصود: label `allow-layer-removal` على الـPR.
- `smoke.py` بيستخدم `tools/perf/measure.py` (جلسة وبيانات وهمية، من غير اتصال بالقاعدة).
