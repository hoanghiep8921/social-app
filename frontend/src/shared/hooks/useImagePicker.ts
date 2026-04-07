import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Platform } from 'react-native';
import { supabase } from '@/shared/lib/supabase';
import { useAuth } from '@/core/providers/AuthProvider';

interface UploadResult {
  uri: string;
  publicUrl: string;
}

export function useImagePicker() {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);

  const requestPermission = async (type: 'camera' | 'library') => {
    if (type === 'camera') {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Cần quyền truy cập', 'Vui lòng cho phép truy cập camera trong Cài đặt.');
        return false;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Cần quyền truy cập', 'Vui lòng cho phép truy cập thư viện ảnh trong Cài đặt.');
        return false;
      }
    }
    return true;
  };

  const pickFromLibrary = async (): Promise<string | null> => {
    const granted = await requestPermission('library');
    if (!granted) return null;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]) return null;
    return result.assets[0].uri;
  };

  const pickFromCamera = async (): Promise<string | null> => {
    const granted = await requestPermission('camera');
    if (!granted) return null;

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled || !result.assets[0]) return null;
    return result.assets[0].uri;
  };

  const uploadToStorage = async (
    localUri: string,
    bucket: 'avatars' | 'media',
    fileName?: string,
  ): Promise<UploadResult | null> => {
    if (!user) return null;
    setUploading(true);

    try {
      // Detect real file extension from URI (iOS often gives .png even for jpg)
      const uriExt = localUri.split('.').pop()?.toLowerCase() ?? 'jpg';
      const realExt = uriExt === 'heic' ? 'jpg' : uriExt; // HEIC → jpg
      const name = fileName
        ? fileName.replace(/\.\w+$/, `.${realExt}`) // fix extension in provided name
        : `${Date.now()}.${realExt}`;
      const filePath = `${user.id}/${name}`;
      const contentType = realExt === 'png' ? 'image/png' : realExt === 'webp' ? 'image/webp' : 'image/jpeg';

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Chưa đăng nhập');

      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${filePath}`;

      const photo = {
        uri: localUri,
        type: contentType,
        name: name,
      };

      const formData = new FormData();
      formData.append('file', photo as unknown as Blob);

      console.log(`Uploading ${bucket}/${filePath} via REST API`);

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'x-upsert': 'true',
        },
        body: formData,
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.error('Upload response error:', response.status, errBody);
        throw new Error(`Upload failed: ${response.status}`);
      }

      const data = await response.json();
      console.log('Upload OK:', data?.Key ?? data);

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      // Add cache buster so app loads fresh image
      const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      return {
        uri: localUri,
        publicUrl,
      };
    } catch (err) {
      console.error('Upload failed:', err);
      Alert.alert('Lỗi tải ảnh', err instanceof Error ? err.message : 'Không thể tải ảnh lên');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const pickAndUploadAvatar = async (): Promise<{ localUri: string; publicUrl: string | null } | null> => {
    const uri = await pickFromLibrary();
    if (!uri) return null;

    const ext = uri.split('.').pop()?.toLowerCase() ?? 'jpg';
    const result = await uploadToStorage(uri, 'avatars', `avatar.${ext}`);
    return {
      localUri: uri,
      publicUrl: result?.publicUrl ?? null,
    };
  };

  const pickAndUploadMedia = async (source: 'camera' | 'library' = 'library'): Promise<UploadResult | null> => {
    const uri = source === 'camera' ? await pickFromCamera() : await pickFromLibrary();
    if (!uri) return null;

    // Use 'avatars' bucket (public) for all uploads — 'media' bucket is private
    return uploadToStorage(uri, 'avatars');
  };

  return {
    uploading,
    pickFromLibrary,
    pickFromCamera,
    pickAndUploadAvatar,
    pickAndUploadMedia,
  };
}
