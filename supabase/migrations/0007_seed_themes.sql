-- ============================================================================
-- CafeLoop · 0007 · Seed the theme catalog (20 presets)
-- Safe to re-run. Generated from src/features/themes/themes.ts — keep that
-- file as the visual source of truth and regenerate this seed when it changes.
-- ============================================================================

insert into public.themes (id, name, tagline, category, description, is_premium, sort_order, tokens)
values
  (
    'modern-minimal', 'Modern Minimal', 'Quiet confidence', 'Minimal', 'Gallery-white surfaces, graphite type and razor-clean spacing.',
    false, 0, $tokens${"background":"#ffffff","surface":"#ffffff","border":"#e8e5e0","text":"#111111","muted":"#6b6b6b","primary":"#111111","primaryText":"#ffffff","accent":"#111111","accentText":"#ffffff","chip":"#f4f2ef","chipText":"#1b1b1b","price":"#111111","headerTint":"#faf9f7","radius":14,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04)","fontDisplay":"'DM Sans', ui-sans-serif, system-ui, sans-serif","fontBody":"'DM Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":600,"headingTracking":"-0.03em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'coffee-house', 'Coffee House', 'Slow mornings, warm wood', 'Rustic', 'Cream paper, roasted browns and a cosy editorial serif.',
    false, 1, $tokens${"background":"#f5ebdd","backgroundImage":"radial-gradient(120% 80% at 50% 0%, #fbf4e9 0%, #f5ebdd 55%, #ecdcc6 100%)","surface":"#fffbf4","border":"#e2d0b8","text":"#33231a","muted":"#7b644f","primary":"#4a2e1f","primaryText":"#fff6e9","accent":"#b5653a","accentText":"#fff8f0","chip":"#ebdcc7","chipText":"#3f2c1f","price":"#4a2e1f","headerTint":"#3b2518","radius":12,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)","fontDisplay":"'Fraunces', ui-serif, Georgia, serif","fontBody":"'Instrument Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"-0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'luxury-black', 'Luxury Black', 'After-dark fine dining', 'Dark', 'Obsidian glass with champagne-gold rules and high-contrast serif.',
    true, 2, $tokens${"background":"#0b0b0c","backgroundImage":"radial-gradient(90% 60% at 50% -10%, rgb(201 162 39 / 0.22) 0%, transparent 60%)","surface":"#16161a","border":"#2a2a30","text":"#f5f2ea","muted":"#a6a196","primary":"#c9a227","primaryText":"#121212","accent":"#d8b65a","accentText":"#121212","chip":"#1f1f24","chipText":"#e6dcc2","price":"#d8b65a","headerTint":"#111114","radius":4,"borderWidth":1,"shadow":"0 20px 50px -24px rgb(0 0 0 / 0.8)","fontDisplay":"'Cormorant Garamond', ui-serif, Georgia, serif","fontBody":"'DM Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"0.01em","headingCase":"normal","labelUppercase":true}$tokens$::jsonb
  ),
  (
    'rustic-cafe', 'Rustic Cafe', 'Farm tables & linen', 'Rustic', 'Sun-bleached terracotta, olive accents and bookish serifs.',
    false, 3, $tokens${"background":"#f3e7d6","backgroundImage":"repeating-linear-gradient(0deg, rgb(120 90 60 / 0.035) 0 1px, transparent 1px 4px), radial-gradient(100% 70% at 0% 0%, #f9f0e2, #f3e7d6 60%, #ead9c1)","surface":"#fbf3e6","border":"#dcc8ac","text":"#3a2a1e","muted":"#806b57","primary":"#a65a3a","primaryText":"#fff8ef","accent":"#6b7f4b","accentText":"#f6faef","chip":"#e9d9c2","chipText":"#42311f","price":"#8f4a2e","headerTint":"#2f4a3a","radius":6,"borderWidth":1,"shadow":"0 2px 0 rgb(120 90 60 / 0.12)","fontDisplay":"'Libre Baskerville', ui-serif, Georgia, serif","fontBody":"'Instrument Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":400,"headingTracking":"-0.01em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'italian-trattoria', 'Italian Trattoria', 'A table in Tuscany', 'Elegant', 'Tomato red, basil green and warm parchment with classical roman type.',
    false, 4, $tokens${"background":"#fff8ec","backgroundImage":"radial-gradient(circle at 12px 12px, rgb(185 58 43 / 0.05) 1.5px, transparent 1.6px), radial-gradient(100% 60% at 50% 0%, #fffdf8, #fff8ec 70%)","surface":"#ffffff","border":"#ead9c4","text":"#2a1f1a","muted":"#7a6a5e","primary":"#b93a2b","primaryText":"#fff7f0","accent":"#2f6b4f","accentText":"#f3faf5","chip":"#f6e6d4","chipText":"#4a2c1f","price":"#b93a2b","headerTint":"#2f6b4f","radius":10,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04)","fontDisplay":"'Playfair Display', ui-serif, Georgia, serif","fontBody":"'DM Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":600,"headingTracking":"-0.015em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'pastel-bakery', 'Pastel Bakery', 'Sugar, spice, everything nice', 'Playful', 'Strawberry cream, butter-soft shapes and rounded friendly type.',
    false, 5, $tokens${"background":"#fff3f6","backgroundImage":"radial-gradient(80% 60% at 100% 0%, #ffe4ee 0%, transparent 70%), radial-gradient(70% 50% at 0% 100%, #eaf4fb 0%, transparent 70%)","surface":"#ffffff","border":"#ffd9e3","text":"#4a2b36","muted":"#9b7382","primary":"#e8799b","primaryText":"#ffffff","accent":"#5aa6cf","accentText":"#ffffff","chip":"#ffe4ec","chipText":"#7c3c53","price":"#d95783","headerTint":"#f9d4e0","radius":24,"borderWidth":2,"shadow":"0 6px 0 rgb(255 205 222 / 0.55)","fontDisplay":"'Nunito', ui-sans-serif, system-ui, sans-serif","fontBody":"'Nunito', ui-sans-serif, system-ui, sans-serif","headingWeight":800,"headingTracking":"-0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'vintage-coffee', 'Vintage Coffee', 'Est. 1962', 'Rustic', 'Aged paper, sepia inks and letterpress-inspired uppercase headings.',
    false, 6, $tokens${"background":"#efe3cc","backgroundImage":"radial-gradient(120% 90% at 50% 10%, #f5ebd8 0%, #efe3cc 55%, #e3d2b3 100%)","surface":"#f8efde","border":"#d6c2a0","text":"#3b2a1a","muted":"#7e6a52","primary":"#6b4a2f","primaryText":"#fbf2e2","accent":"#9c6b3f","accentText":"#fdf6ea","chip":"#e4d3b7","chipText":"#46331f","price":"#6b4a2f","headerTint":"#4b3320","radius":2,"borderWidth":1,"shadow":"2px 2px 0 rgb(107 74 47 / 0.14)","fontDisplay":"'Playfair Display', ui-serif, Georgia, serif","fontBody":"'Instrument Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":700,"headingTracking":"0.04em","headingCase":"uppercase","labelUppercase":true}$tokens$::jsonb
  ),
  (
    'japanese-minimal', 'Japanese Minimal', 'Ma — intentional space', 'Minimal', 'Washi white, ink black, one vermilion accent and generous air.',
    true, 7, $tokens${"background":"#f7f5f0","backgroundImage":"linear-gradient(90deg, transparent calc(50% - 0.5px), rgb(35 33 30 / 0.05) 50%, transparent calc(50% + 0.5px))","surface":"#ffffff","border":"#e5e1d8","text":"#23211e","muted":"#85817a","primary":"#23211e","primaryText":"#ffffff","accent":"#b4452f","accentText":"#fff8f3","chip":"#efece4","chipText":"#33302b","price":"#23211e","headerTint":"#efece4","radius":2,"borderWidth":1,"shadow":"none","fontDisplay":"'Shippori Mincho', ui-serif, Georgia, serif","fontBody":"'Outfit', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'modern-bistro', 'Modern Bistro', 'Neighbourhood, elevated', 'Minimal', 'Deep forest green, butter amber and contemporary serif headings.',
    false, 8, $tokens${"background":"#fafaf7","backgroundImage":"radial-gradient(90% 55% at 50% 0%, #f0f3ea 0%, transparent 65%)","surface":"#ffffff","border":"#e3e4dc","text":"#1c1f1a","muted":"#6e7368","primary":"#1f3d2b","primaryText":"#f7f8f2","accent":"#d98e32","accentText":"#1c1409","chip":"#eef0e7","chipText":"#22321f","price":"#1f3d2b","headerTint":"#1f3d2b","radius":16,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)","fontDisplay":"'Fraunces', ui-serif, Georgia, serif","fontBody":"'DM Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"-0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'green-garden', 'Green Garden', 'Fresh from the greenhouse', 'Organic', 'Morning-mist green, leaf shadows and sunny citrus highlights.',
    false, 9, $tokens${"background":"#f1f7ee","backgroundImage":"radial-gradient(80% 50% at 100% 0%, #dff0d8 0%, transparent 65%), radial-gradient(70% 45% at 0% 100%, #eef6e2 0%, transparent 70%)","surface":"#ffffff","border":"#d5e6ce","text":"#1f3324","muted":"#62806a","primary":"#2f6b3c","primaryText":"#f4fbf2","accent":"#e39a3b","accentText":"#2a1a05","chip":"#e1efdb","chipText":"#24402b","price":"#2f6b3c","headerTint":"#2f6b3c","radius":16,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)","fontDisplay":"'DM Serif Display', ui-serif, Georgia, serif","fontBody":"'DM Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":400,"headingTracking":"-0.01em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'elegant-white', 'Elegant White', 'Jewelry-box restraint', 'Elegant', 'Pure white, hairline borders, sharp corners and antique-gold details.',
    false, 10, $tokens${"background":"#ffffff","surface":"#ffffff","border":"#ece9e3","text":"#141414","muted":"#767676","primary":"#141414","primaryText":"#ffffff","accent":"#b08d57","accentText":"#ffffff","chip":"#f7f4ee","chipText":"#2a2a2a","price":"#141414","headerTint":"#faf8f4","radius":0,"borderWidth":1,"shadow":"none","fontDisplay":"'Playfair Display', ui-serif, Georgia, serif","fontBody":"'Instrument Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"0.005em","headingCase":"normal","labelUppercase":true}$tokens$::jsonb
  ),
  (
    'dark-roast', 'Dark Roast', 'Bold, smoky, nocturnal', 'Dark', 'Espresso-dark canvas with crema highlights and an amber ember accent.',
    false, 11, $tokens${"background":"#17110d","backgroundImage":"radial-gradient(80% 50% at 50% 0%, rgb(217 123 74 / 0.18) 0%, transparent 65%)","surface":"#221912","border":"#3a2b20","text":"#f4e7d8","muted":"#b09a86","primary":"#e8c9a0","primaryText":"#1b130e","accent":"#d97b4a","accentText":"#1b130e","chip":"#2c2018","chipText":"#e6d2bb","price":"#e8c9a0","headerTint":"#120d09","radius":14,"borderWidth":1,"shadow":"0 16px 40px -22px rgb(0 0 0 / 0.7)","fontDisplay":"'Fraunces', ui-serif, Georgia, serif","fontBody":"'Instrument Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"-0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'retro-diner', 'Retro Diner', 'Cherry cola & jukebox', 'Playful', 'Butter-yellow walls, cherry red buttons and teal chrome accents.',
    false, 12, $tokens${"background":"#fff4d6","backgroundImage":"repeating-linear-gradient(135deg, rgb(226 62 87 / 0.04) 0 14px, transparent 14px 28px)","surface":"#ffffff","border":"#e8d4a4","text":"#29323c","muted":"#6f7a85","primary":"#e23e57","primaryText":"#ffffff","accent":"#2ba6a6","accentText":"#ffffff","chip":"#ffe7b8","chipText":"#3b2c12","price":"#e23e57","headerTint":"#e23e57","radius":18,"borderWidth":2,"shadow":"0 4px 0 rgb(232 212 164 / 0.7)","fontDisplay":"'Bricolage Grotesque', ui-sans-serif, system-ui, sans-serif","fontBody":"'Outfit', ui-sans-serif, system-ui, sans-serif","headingWeight":800,"headingTracking":"-0.01em","headingCase":"uppercase","labelUppercase":true}$tokens$::jsonb
  ),
  (
    'french-bakery', 'French Bakery', 'Bonjour, Paris', 'Elegant', 'Warm croissant crumbs, navy ink and gilded italic flourishes.',
    true, 13, $tokens${"background":"#fdf6ec","backgroundImage":"radial-gradient(100% 60% at 50% 0%, #fffaf2 0%, #fdf6ec 60%, #f7ecda 100%)","surface":"#fffdf9","border":"#eadfcb","text":"#232d45","muted":"#6f7689","primary":"#26365e","primaryText":"#fffdf7","accent":"#c2914b","accentText":"#221605","chip":"#f3e8d6","chipText":"#2b3550","price":"#26365e","headerTint":"#26365e","radius":8,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)","fontDisplay":"'Playfair Display', ui-serif, Georgia, serif","fontBody":"'Instrument Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"-0.01em","headingCase":"italic"}$tokens$::jsonb
  ),
  (
    'industrial-cafe', 'Industrial Cafe', 'Concrete & steel', 'Bold', 'Raw concrete grey, graphite type, rust accents and square geometry.',
    false, 14, $tokens${"background":"#ecece7","backgroundImage":"repeating-linear-gradient(90deg, rgb(30 30 28 / 0.03) 0 1px, transparent 1px 48px)","surface":"#f7f7f3","border":"#cfcfc6","text":"#1e1e1c","muted":"#6b6b64","primary":"#2b2b29","primaryText":"#f7f7f3","accent":"#b45309","accentText":"#fff9f0","chip":"#deded6","chipText":"#222220","price":"#1e1e1c","headerTint":"#222220","radius":2,"borderWidth":1,"shadow":"4px 4px 0 rgb(30 30 28 / 0.1)","fontDisplay":"'Space Grotesk', ui-sans-serif, system-ui, sans-serif","fontBody":"'Space Grotesk', ui-sans-serif, system-ui, sans-serif","headingWeight":700,"headingTracking":"-0.02em","headingCase":"uppercase","labelUppercase":true}$tokens$::jsonb
  ),
  (
    'warm-earth', 'Warm Earth', 'Clay, oat & amber', 'Organic', 'Soft clay tones, oat-milk surfaces and welcoming serif display.',
    false, 15, $tokens${"background":"#f6eee4","backgroundImage":"radial-gradient(90% 60% at 100% 0%, #fbf1e3 0%, transparent 70%), radial-gradient(80% 50% at 0% 100%, #f0e0cd 0%, transparent 70%)","surface":"#fffbf5","border":"#e4d2bd","text":"#3a2a1e","muted":"#866f5b","primary":"#7c4a2d","primaryText":"#fff8ef","accent":"#c98a45","accentText":"#2a1807","chip":"#eedfcb","chipText":"#45301f","price":"#7c4a2d","headerTint":"#7c4a2d","radius":16,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)","fontDisplay":"'DM Serif Display', ui-serif, Georgia, serif","fontBody":"'DM Sans', ui-sans-serif, system-ui, sans-serif","headingWeight":400,"headingTracking":"-0.01em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'nordic-cafe', 'Nordic Cafe', 'Hygge, simplified', 'Minimal', 'Cool fjord greys, snow-white cards and calm geometric sans type.',
    false, 16, $tokens${"background":"#f4f6f8","backgroundImage":"radial-gradient(90% 55% at 50% 0%, #ffffff 0%, #f4f6f8 60%, #e9eef3 100%)","surface":"#ffffff","border":"#dce2e8","text":"#1f2a37","muted":"#6b7785","primary":"#2b3a4a","primaryText":"#f8fafc","accent":"#6c8ead","accentText":"#ffffff","chip":"#e8edf2","chipText":"#25303d","price":"#2b3a4a","headerTint":"#2b3a4a","radius":10,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04)","fontDisplay":"'Outfit', ui-sans-serif, system-ui, sans-serif","fontBody":"'Outfit', ui-sans-serif, system-ui, sans-serif","headingWeight":500,"headingTracking":"-0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'premium-gold', 'Premium Gold', 'Members-only aura', 'Dark', 'Black-tie palette: matte black, burnished gold and spaced capitals.',
    true, 17, $tokens${"background":"#12100e","backgroundImage":"radial-gradient(70% 45% at 50% 0%, rgb(212 175 55 / 0.2) 0%, transparent 65%)","surface":"#1b1815","border":"#322b22","text":"#f4ede2","muted":"#b3a693","primary":"#d4af37","primaryText":"#14110d","accent":"#e5c76b","accentText":"#14110d","chip":"#26201a","chipText":"#ebd9a8","price":"#e5c76b","headerTint":"#0d0b09","radius":2,"borderWidth":1,"shadow":"0 24px 60px -28px rgb(0 0 0 / 0.85)","fontDisplay":"'Cormorant Garamond', ui-serif, Georgia, serif","fontBody":"'Outfit', ui-sans-serif, system-ui, sans-serif","headingWeight":600,"headingTracking":"0.045em","headingCase":"uppercase","labelUppercase":true}$tokens$::jsonb
  ),
  (
    'fresh-natural', 'Fresh & Natural', 'Cold-pressed & clean', 'Organic', 'Bright leaf green, dewy whites and soft pill-shaped surfaces.',
    false, 18, $tokens${"background":"#f7fbf4","backgroundImage":"radial-gradient(80% 50% at 100% 0%, #e6f5dc 0%, transparent 65%)","surface":"#ffffff","border":"#dcebd3","text":"#1e3123","muted":"#5f7a66","primary":"#4c8c4a","primaryText":"#f6fbf3","accent":"#7fa82e","accentText":"#ffffff","chip":"#e9f4e1","chipText":"#254029","price":"#3f7a40","headerTint":"#4c8c4a","radius":20,"borderWidth":1,"shadow":"0 1px 2px rgb(0 0 0 / 0.04), 0 10px 30px -18px rgb(0 0 0 / 0.18)","fontDisplay":"'Outfit', ui-sans-serif, system-ui, sans-serif","fontBody":"'Outfit', ui-sans-serif, system-ui, sans-serif","headingWeight":600,"headingTracking":"-0.02em","headingCase":"normal"}$tokens$::jsonb
  ),
  (
    'urban-street', 'Urban Street Cafe', 'Loud, late, alive', 'Bold', 'Asphalt black, acid-lime highlight and unapologetic grotesque type.',
    true, 19, $tokens${"background":"#141414","backgroundImage":"repeating-linear-gradient(-45deg, rgb(255 255 255 / 0.025) 0 2px, transparent 2px 12px)","surface":"#1c1c1c","border":"#2e2e2e","text":"#f5f5f5","muted":"#a3a3a3","primary":"#e7ff3a","primaryText":"#101010","accent":"#ff5c36","accentText":"#140600","chip":"#262626","chipText":"#e7ff3a","price":"#e7ff3a","headerTint":"#0e0e0e","radius":6,"borderWidth":1,"shadow":"0 14px 34px -18px rgb(0 0 0 / 0.9)","fontDisplay":"'Space Grotesk', ui-sans-serif, system-ui, sans-serif","fontBody":"'Space Grotesk', ui-sans-serif, system-ui, sans-serif","headingWeight":700,"headingTracking":"-0.03em","headingCase":"uppercase","labelUppercase":true}$tokens$::jsonb
  )
on conflict (id) do update
set name = excluded.name,
    tagline = excluded.tagline,
    category = excluded.category,
    description = excluded.description,
    is_premium = excluded.is_premium,
    sort_order = excluded.sort_order,
    tokens = excluded.tokens;
