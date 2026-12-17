-- رجوع complaints_04: إخفاء الأسباب الجديدة (من غير حذف عشان الشكاوى القديمة تفضل مربوطة بيها)
update public.complaint_reasons set active = false
 where code in ('kebab_verdure','kebab_carne_cruda','kebab_carne_secca','kebab_salsa','kebab_freddo',
  'panino_pane','panino_ripieno','panino_freddo','piadina_piada','piadina_ripieno',
  'box_rotto','box_unto','box_sporco','fritti_molli','fritti_freddi','fritti_unti','fritti_crudi','fritti_pochi');
