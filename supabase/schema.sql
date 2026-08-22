-- ============================================================================
-- AURELIA — Fix mismatched menu photos
-- Run this in Supabase Dashboard → SQL Editor → New Query
-- This ONLY updates the image_url column for each dish, matched by name.
-- These are the exact URLs already defined in your schema.sql seed data —
-- your live database has simply drifted from them. Nothing else is touched.
-- ============================================================================

update menu_items set image_url = 'https://images.unsplash.com/photo-1602492002092-bff0e3e730f2?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Seared Foie Gras';
update menu_items set image_url = 'https://images.unsplash.com/photo-1537785713284-0015ce8a145c?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Heirloom Beet Carpaccio';
update menu_items set image_url = 'https://images.unsplash.com/photo-1763297148896-349a3d62435b?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Roasted Bone Marrow';
update menu_items set image_url = 'https://images.unsplash.com/photo-1558199141-391d935676f0?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Wagyu Tenderloin';
update menu_items set image_url = 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Pan-Seared Chilean Sea Bass';
update menu_items set image_url = 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Truffle Risotto';
update menu_items set image_url = 'https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Braised Short Rib';
update menu_items set image_url = 'https://images.unsplash.com/photo-1657618217273-00513772e15d?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Lobster Thermidor';
update menu_items set image_url = 'https://images.unsplash.com/photo-1605807646983-377bc5a76493?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Valrhona Chocolate Fondant';
update menu_items set image_url = 'https://images.unsplash.com/photo-1779094543236-6c64b71ae14e?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Crème Brûlée';
update menu_items set image_url = 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Deconstructed Tiramisu';
update menu_items set image_url = 'https://images.unsplash.com/photo-1662712043044-a3a77bea58f8?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Sommelier Wine Pairing';
update menu_items set image_url = 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Signature Old Fashioned';
update menu_items set image_url = 'https://images.unsplash.com/photo-1551753103-f121bd83be46?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Artisan Sparkling Water';
