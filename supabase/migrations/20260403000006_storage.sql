-- SRV-011: Supabase Storage buckets and policies

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('media', 'media', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']);

-- ============================================================
-- avatars bucket policies (public read, owner write)
-- ============================================================

-- Anyone can view avatars (public bucket)
CREATE POLICY "avatars_select_public" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

-- Users can upload their own avatar (path: {user_id}/*)
CREATE POLICY "avatars_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can update their own avatar
CREATE POLICY "avatars_update_own" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own avatar
CREATE POLICY "avatars_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================
-- media bucket policies (private — owner + paired caregivers)
-- ============================================================

-- Users can read their own media
CREATE POLICY "media_select_own" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Caregivers can read media of their paired elders
CREATE POLICY "media_select_caregiver" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'media'
    AND EXISTS (
      SELECT 1 FROM public.guardian_pairs
      WHERE guardian_pairs.elder_id = ((storage.foldername(name))[1])::uuid
        AND guardian_pairs.caregiver_id = auth.uid()
        AND guardian_pairs.status = 'active'
    )
  );

-- Users can upload their own media
CREATE POLICY "media_insert_own" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Users can delete their own media
CREATE POLICY "media_delete_own" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'media'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
