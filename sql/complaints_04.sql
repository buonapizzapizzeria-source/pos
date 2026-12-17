-- complaints_04: أسباب شكاوى تفصيلية (b38.251) — بيانات فقط، من غير تغيير جداول ولا دوال.
-- الكود بيبدأ باسم القسم (kebab_ / panino_ / piadina_ / box_ / fritti_) والصفحة بتجمّعهم تحت أيقونة القسم.
-- آمن للتكرار (on conflict do nothing). الرجوع: sql/complaints_04_rollback.sql
insert into public.complaint_reasons (code,label_it,label_ar,emoji,sort_order,show_online) values
 ('kebab_verdure',      'Verdure non fresche',            'كباب: الخضار مش فريش',                '🥬', 110, true),
 ('kebab_carne_cruda',  'Carne poco cotta',               'كباب: اللحمة ناقصة سوا',               '🥩', 120, true),
 ('kebab_carne_secca',  'Carne troppo cotta / secca',     'كباب: اللحمة مستوية زيادة أو ناشفة',   '🔥', 130, true),
 ('kebab_salsa',        'Salsa sbagliata o troppa',       'كباب: الصوص غلط أو كتير',              '🥫', 140, true),
 ('kebab_freddo',       'Kebab freddo',                   'كباب: وصل بارد',                       '🥶', 150, true),
 ('panino_pane',        'Pane duro, secco o bruciato',    'بانينو: العيش ناشف أو محروق',          '🥖', 210, true),
 ('panino_ripieno',     'Ripieno scarso o sbagliato',     'بانينو: الحشو قليل أو غلط',            '🥪', 220, true),
 ('panino_freddo',      'Panino freddo',                  'بانينو: وصل بارد',                     '🥶', 230, true),
 ('piadina_piada',      'Piadina secca o rotta',          'بياديينا: العجينة ناشفة أو مقطوعة',    '🫓', 240, true),
 ('piadina_ripieno',    'Piadina: ripieno scarso',        'بياديينا: الحشو قليل أو غلط',          '🥙', 250, true),
 ('box_rotto',          'Box rotto o aperto',             'البوكس مكسور أو مفتوح',                '📦', 310, true),
 ('box_unto',           'Box unto / cola',                'البوكس مدهون أو بيسرّب',               '💧', 320, true),
 ('box_sporco',         'Box sporco',                     'البوكس مش نضيف',                       '🧽', 330, true),
 ('fritti_molli',       'Patatine / fritti mollicci',     'البطاطس أو المقليات طرية',             '🍟', 410, true),
 ('fritti_freddi',      'Fritti freddi',                  'المقليات باردة',                       '🧊', 420, true),
 ('fritti_unti',        'Fritti troppo unti',             'المقليات غرقانة زيت',                  '🛢️', 430, true),
 ('fritti_crudi',       'Fritti poco cotti o bruciati',   'المقليات نيّة أو محروقة',              '🔥', 440, true),
 ('fritti_pochi',       'Porzione scarsa o mancante',     'كمية المقليات قليلة أو ناقصة',         '🍤', 450, true)
on conflict (code) do nothing;
