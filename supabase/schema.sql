-- ============================================================================
-- AURELIA — Fix mismatched menu photos
-- Run this in Supabase Dashboard → SQL Editor → New Query
-- This ONLY updates the image_url column for each dish, matched by name.
-- These are the exact URLs already defined in your schema.sql seed data —
-- your live database has simply drifted from them. Nothing else is touched.
-- ============================================================================

update menu_items set image_url = 'https://images.unsplash.com/photo-1602492002092-bff0e3e730f2?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Seared Foie Gras';
update menu_items set image_url = 'https://images.unsplash.com/photo-1537785713284-0015ce8a145c?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Heirloom Beet Carpaccio';
update menu_items set image_url = 'https://images.unsplash.com/photo-1597430123721-a0a4fe363a54?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Roasted Bone Marrow';
update menu_items set image_url = 'https://images.unsplash.com/photo-1558199141-391d935676f0?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Wagyu Tenderloin';
update menu_items set image_url = 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Pan-Seared Chilean Sea Bass';
update menu_items set image_url = 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Truffle Risotto';
update menu_items set image_url = 'https://images.unsplash.com/photo-1602473812169-ede177b00aea?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Braised Short Rib';
update menu_items set image_url = 'https://images.unsplash.com/photo-1632389879997-330b17bf1923?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Lobster Thermidor';
update menu_items set image_url = 'https://images.unsplash.com/photo-1608108132933-741a71c144ef?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Valrhona Chocolate Fondant';
update menu_items set image_url = 'https://images.unsplash.com/photo-1750437709423-4b7e3e49c21b?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Crème Brûlée';
update menu_items set image_url = 'https://images.unsplash.com/photo-1713774788179-e36fc040d810?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Deconstructed Tiramisu';
update menu_items set image_url = 'https://images.unsplash.com/photo-1662712043044-a3a77bea58f8?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Sommelier Wine Pairing';
update menu_items set image_url = 'https://images.unsplash.com/photo-1635380673300-308e6a26c7e4?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Signature Old Fashioned';
update menu_items set image_url = 'https://images.unsplash.com/photo-1458945037814-389ec6994cbd?auto=format&fit=crop&w=800&h=600&q=80' where name = 'Artisan Sparkling Water';
