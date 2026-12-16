# tools/perf — قياس ثبات الواجهة عند الفتح (b38.141)

قياس بس، من غير أي تغيير في التطبيق. بيفتح `index.html` في Chromium (Playwright) بجلسة موظف وهمية وبيانات وهمية (منيو 24 صنف، من غير أوردرات ولا أرقام زباين)، وبيسجّل:

- أوقات: أول رسمة، ظهور الواجهة (`#app`)، الكشف بعد الستارة (من b38.142)، DOMContentLoaded، آخر تغيير ظاهر.
- كل عنصر ظاهر (زرار، خانة، شريط…) اتحرك أو اتغيّر مقاسه أو لونه أو ظهر/اختفى بعد أول رسمة، فريم بفريم لمدة 8 ثواني.
- كل كتابة في الـDOM بعد أول رسمة، ومين عملها (السطر في `index.html` ← الجزء في `src/`).
- Layout shift (CLS) ومصادره، وكل `setInterval` وصاحبه (بعد طبقات التغليف `010/022/023`).

```
export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers      # لو المتصفحات مش في المكان الافتراضي
python3 tools/perf/measure.py . /tmp/now.json --runs 3            # 3 أجهزة: موبايل عمودي/أفقي + تابلت
python3 tools/perf/measure.py . /tmp/now.json --cpu 4 --only=phone-portrait   # معالج أبطأ 4 مرات (زي موبايل متوسط)
python3 tools/perf/measure.py . /tmp/now.json --shots /tmp/shots  # صور كل 0.15–5 ث
python3 tools/perf/report.py /tmp/now.json [docs/perf/archive/b38.140-baseline.json] > /tmp/report.md
```

- `blame` تقدير: كل طبقة كتبت في الـDOM قبل فريم فيه تغيير ظاهر بـ40ms أو أقل بتاخد عدد التغييرات دي. مفيد للترتيب، مش رقم دقيق.
- القيم على جهاز السحابة (معالج سريع). على الموبايل الحقيقي الأوقات أطول (جرّب `--cpu 4`).
- `supabase-js` بيتنزّل مرة واحدة من npm (`tools/perf/vendor/`، متجاهل في git). مفيش أي اتصال بقاعدة المحل: كل طلبات Supabase بترد ببيانات وهمية جوه المتصفح.
