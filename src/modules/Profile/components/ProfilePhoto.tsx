import React, { useEffect, useState } from 'react';
import { Alert, Image, Modal, Pressable, Text, View } from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  type ImagePickerResponse,
} from 'react-native-image-picker';
import { askCameraPermission, openSettings } from '../../../handler/Permission';
import { deletePhoto, photoExists, savePhoto } from '../../../handler/Photo';
import storage from '../../../handler/Storage';
import StaticVariables from '../../../preference/StaticVariables';
import styles from '../style';

type ProfilePhotoProps = {
  photoUri: string | null;
  onPhotoChange: (uri: string | null) => void;
};

const pickerOptions = {
  mediaType: 'photo' as const,
};

const getDisplayUri = (path: string) =>
  path.startsWith('file://') ? path : `file://${path}`;

export default function ProfilePhoto({
  photoUri,
  onPhotoChange,
}: ProfilePhotoProps) {
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadSavedPhoto = async () => {
      const savedPath = storage.getString(StaticVariables.KEY_PROFILE_PHOTO);
      if (!savedPath) return;

      if (await photoExists(savedPath)) {
        if (isMounted) onPhotoChange(getDisplayUri(savedPath));
        return;
      }

      storage.remove(StaticVariables.KEY_PROFILE_PHOTO);
      if (isMounted) onPhotoChange(null);
    };

    void loadSavedPhoto().catch(() => {
      storage.remove(StaticVariables.KEY_PROFILE_PHOTO);
      if (isMounted) onPhotoChange(null);
    });

    return () => {
      isMounted = false;
    };
  }, [onPhotoChange]);

  const handlePhotoSelected = async (uri: string) => {
    let savedPath: string | undefined;

    try {
      savedPath = await savePhoto(uri);
      const oldPath = storage.getString(StaticVariables.KEY_PROFILE_PHOTO);

      if (oldPath && oldPath !== savedPath) await deletePhoto(oldPath);

      storage.set(StaticVariables.KEY_PROFILE_PHOTO, savedPath);
      onPhotoChange(getDisplayUri(savedPath));
    } catch {
      if (savedPath) await deletePhoto(savedPath).catch(() => undefined);
      Alert.alert(
        'Photo unavailable',
        'We could not save that photo. Please try again.',
      );
    }
  };

  const handleDeletePhoto = async () => {
    setModalVisible(false);

    try {
      const savedPath = storage.getString(StaticVariables.KEY_PROFILE_PHOTO);
      if (savedPath) await deletePhoto(savedPath);
      storage.remove(StaticVariables.KEY_PROFILE_PHOTO);
      onPhotoChange(null);
    } catch {
      Alert.alert(
        'Photo unavailable',
        'We could not delete that photo. Please try again.',
      );
    }
  };

  const handlePickerResponse = (response: ImagePickerResponse) => {
    if (response.didCancel) return;

    if (response.errorCode) {
      Alert.alert(
        'Photo unavailable',
        'We could not choose that photo. Please try again.',
      );
      return;
    }

    const uri = response.assets?.[0]?.uri;
    if (uri) void handlePhotoSelected(uri);
  };

  const handleChooseFromGallery = () => {
    setModalVisible(false);
    launchImageLibrary(pickerOptions, handlePickerResponse);
  };

  const handleTakePhoto = async () => {
    setModalVisible(false);

    try {
      const permissionStatus = await askCameraPermission();

      if (permissionStatus === 'denied') {
        Alert.alert(
          'Camera access needed',
          'CoffeeNotes needs camera access to take your profile photo.',
        );
        return;
      }

      if (permissionStatus === 'blocked') {
        Alert.alert(
          'Camera access blocked',
          'Allow camera access in your device settings to take a profile photo.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open settings', onPress: () => void openSettings() },
          ],
        );
        return;
      }

      launchCamera(pickerOptions, handlePickerResponse);
    } catch {
      Alert.alert(
        'Camera unavailable',
        'We could not open the camera. Please try again.',
      );
    }
  };

  return (
    <>
      <Pressable onPress={() => setModalVisible(true)}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.initialsCircle} />
        ) : (
          <View style={styles.initialsCircle}>
            <Text style={styles.initials}>CN</Text>
          </View>
        )}
      </Pressable>

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Profile photo</Text>
            <Pressable style={styles.modalButton} onPress={handleTakePhoto}>
              <Text style={styles.modalButtonText}>Take photo</Text>
            </Pressable>
            <Pressable
              style={styles.modalButton}
              onPress={handleChooseFromGallery}
            >
              <Text style={styles.modalButtonText}>Choose from gallery</Text>
            </Pressable>
            <Pressable
              style={styles.modalButton}
              onPress={() => void handleDeletePhoto()}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </Pressable>
            <Pressable
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}
