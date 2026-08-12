import { useState } from "react";
import { Text, View, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { File } from "expo-file-system";

// ⚠️ UPDATE WITH YOUR COMPUTER'S LOCAL LAN IP
const SERVER_IP = '10.179.199.35';
const API_BASE_URL = `http://${SERVER_IP}:3000/api`;

export default function Index() {
  // --- STATE MACHINE ---
  const [originalUri, setOriginalUri] = useState<string | null>(null); // Untouched photo
  const [currentUri, setCurrentUri] = useState<string | null>(null);   // Applied working photo
  const [previewUri, setPreviewUri] = useState<string | null>(null);   // Displayed photo

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [hasUnsavedChange, setHasUnsavedChange] = useState<boolean>(false);

  // 1. Import Photo from Gallery
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      const selected = result.assets[0].uri;

      setOriginalUri(selected);
      setCurrentUri(selected);
      setPreviewUri(selected);

      setHasUnsavedChange(false);
    }
  }


  // 2. Core Processing Handler (Grayscale or Remove BG)
  const applyTool = async (endpoint: 'grayscale' | 'remove-bg') => {
    if (!currentUri) return;

    setIsProcessing(true);

    // ⚠️ Handle Grayscale
    if (endpoint === 'grayscale') {
      Alert.alert(
        'Grayscale',
        `⚙️ Not Support: ${endpoint}...`
      )
      console.log(`⚙️ Not Support: ${endpoint}...`);
      return
    }

    // Handle Remove BG
    try {

      const formData = new FormData();
      formData.append('photo', new File(currentUri) as any);

      console.log(`Sending request to /${endpoint}... (URI: ${currentUri.substring(0, 30)}...)`);

      const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
        },
      });

      // Check if response is JSON before parsing
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const data = await response.json();
        if (response.ok && data.success) {
          setPreviewUri(data.imageUri);
          setHasUnsavedChange(true);
        } else {
          Alert.alert('Processing Failed', data.error || 'Server error');
        }
      } else {
        const textError = await response.text();
        console.error('Non-JSON Response:', textError);
        Alert.alert('Server Error', 'The server returned an unexpected response.');
      }

    } catch (error) {
      console.error('Fetch Error:', error);
      Alert.alert('Network Error', 'Could not reach processing server.');
    } finally {
      setIsProcessing(false);
    }
  }

  // 3. User Clicks "Apply" (Confirm Changes)
  const handleApply = () => {
    if (previewUri) {
      setCurrentUri(previewUri);
      setHasUnsavedChange(false);
    }
  }

  // 4. User Clicks "Cancel" (Discard Temporary Edit)
  const handleCancel = () => {
    setPreviewUri(currentUri);
    setHasUnsavedChange(false);
  }


  // 5. Reset to Original Photo
  const handleResetTOOriginal = () => {
    setCurrentUri(originalUri);
    setPreviewUri(originalUri);
    setHasUnsavedChange(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headerTitle}>Studio Photo Editor</Text>

      {/* --- PREVIEW AREA --- */}
      <View style={styles.previewContainer}>
        {
          previewUri ?
            (
              <Image
                source={{ uri: previewUri }}
                style={styles.imagePreview}
                contentFit="contain"
                transition={300}
              />
            ) : (
              <Text style={styles.placeholderText}>No image selected</Text>
            )
        }

        {/* Loading Overlay */}
        {
          isProcessing && (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.loadingText}>Processing Magic...</Text>
            </View>
          )
        }
      </View>

      {/* --- CONFIRM / CANCEL TOOLBAR (Shows only when changes are pending) --- */}
      {
        hasUnsavedChange &&
        (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.cancelBtn]}
              onPress={handleCancel}
            >
              <Text style={styles.btnText}>✕ Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.applyBtn]}
              onPress={handleApply}
            >
              <Text style={styles.btnText}>✓ Apply Change</Text>
            </TouchableOpacity>
          </View>
        )
      }


      {/* --- TOOLKIT TOOLBAR --- */}
      <View style={styles.controlsContainer}>
        {
          !originalUri
            ? (
              <TouchableOpacity style={styles.primaryButton} onPress={pickImage}>
                <Text style={styles.primaryButtonText}>Select Photo</Text>
              </TouchableOpacity>
            )
            : (
              <>
                <View style={styles.toolsRow}>
                  <TouchableOpacity
                    style={[styles.toolBtn, isProcessing && styles.disabledBtn]}
                    onPress={() => applyTool('grayscale')}
                    disabled={isProcessing || hasUnsavedChange}
                  >
                    <Text style={styles.toolBtnText}>☯ Black & White</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.toolBtn, isProcessing && styles.disabledBtn]}
                    onPress={() => applyTool('remove-bg')}
                    disabled={isProcessing || hasUnsavedChange}
                  >
                    <Text style={styles.toolBtnText}>✂️ Remove BG</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.secondaryRow}>
                  <TouchableOpacity
                    onPress={pickImage}
                  >
                    <Text style={styles.linkText}>Change Photo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleResetTOOriginal}
                  >
                    <Text style={[styles.linkText, { color: 'red' }]}>Reset to Original</Text>
                  </TouchableOpacity>
                </View>
              </>
            )
        }
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', justifyContent: 'space-between' },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginTop: 15 },

  previewContainer: {
    flex: 1,
    margin: 20,
    backgroundColor: '#1e1e1e',
    borderRadius: 15,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: { width: '100%', height: '100%' },
  placeholderText: { color: '#666', fontSize: 16 },

  loadingOverlay: {
    // ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: { color: '#fff', marginTop: 10, fontWeight: '600' },

  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },
  actionBtn: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#333' },
  applyBtn: { backgroundColor: '#2e7d32' },
  btnText: { color: '#fff', fontWeight: 'bold' },

  controlsContainer: { backgroundColor: '#1e1e1e', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  toolsRow: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  toolBtn: {
    flex: 1,
    backgroundColor: '#2a2a2a',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
  },
  disabledBtn: { opacity: 0.4 },
  toolBtnText: { color: '#fff', fontWeight: '600' },

  secondaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  linkText: { color: '#90caf9', fontSize: 14, fontWeight: '500' },
  primaryButton: { backgroundColor: '#007acc', padding: 16, borderRadius: 10, alignItems: 'center' },
  primaryButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});