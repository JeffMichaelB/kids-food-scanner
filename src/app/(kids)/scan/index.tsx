import React, { useState, useEffect } from 'react';
import { StyleSheet, Alert, Dimensions } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { ThemedView, ThemedText, useThemeColor } from '../../../components/Themed';
import { KidsButton } from '../../../components/KidsButton';
import { KidsIconButton } from '../../../components/KidsIconButton';
import { theme } from '../../../theme';
import { edgeClient, QuotaExceededError } from '../../../utils/api/edgeClient';
import { productCache } from '../../../utils/cache/productCache';
import { useScanHistoryStore } from '../../../store/scanHistoryStore';
import { usePremiumStore } from '../../../store/premiumStore';

const { width, height } = Dimensions.get('window');

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>('back');
  const [isScanning, setIsScanning] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  
  const { addScan } = useScanHistoryStore();
  const { hasReachedLimit, incrementUsage } = usePremiumStore();
  
  const backgroundColor = useThemeColor(theme.color.background);
  const textColor = useThemeColor(theme.color.text);

  useEffect(() => {
    if (hasReachedLimit()) {
      Alert.alert(
        'Daily Limit Reached',
        'You\'ve reached your daily scan limit. Upgrade to premium for unlimited scans!',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => router.push('/(kids)/settings') },
        ]
      );
    }
  }, []);

  if (!permission) {
    // Camera permissions are still loading
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Loading camera...</ThemedText>
      </ThemedView>
    );
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet
    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.permissionContainer}>
          <ThemedText style={styles.permissionTitle} fontSize={theme.fontSize24} fontWeight="bold">
            Camera Access Required
          </ThemedText>
          <ThemedText style={styles.permissionText} fontSize={theme.fontSize16} color={theme.color.textSecondary}>
            We need access to your camera to scan product barcodes and provide nutrition information.
          </ThemedText>
          <KidsButton title="Grant Permission" onPress={requestPermission} />
        </ThemedView>
      </ThemedView>
    );
  }

  const handleBarcodeScanned = async ({ type, data }: { type: string; data: string }) => {
    if (isScanning || scannedBarcode === data) return;
    
    if (hasReachedLimit()) {
      Alert.alert(
        'Daily Limit Reached',
        'You\'ve reached your daily scan limit. Upgrade to premium for unlimited scans!'
      );
      return;
    }

    setIsScanning(true);
    setScannedBarcode(data);

    try {
      // Check cache first
      let productData = await productCache.get(data);
      
      if (!productData) {
        // Fetch from API
        const response = await edgeClient.fetchAndScore(data);
        productData = response.product;
        
        // Cache the result
        await productCache.set(data, productData);
      }

      // Increment usage counter
      await incrementUsage('scans');

      // Add to scan history
      await addScan({
        product_id: productData.id,
        serving_size: productData.serving_size_ref,
        score_total: productData.score_total,
        key_risks: productData.adi_insights?.filter(insight => insight.risk_tier >= 2).map(insight => insight.name) || [],
        key_benefits: [], // TODO: Extract from score components
      });

      // Navigate to product detail
      router.push(`/(kids)/product/${data}`);
      
    } catch (error) {
      console.error('Scan error:', error);
      
      if (error instanceof QuotaExceededError) {
        Alert.alert(
          'Daily Limit Reached',
          error.message,
          [
            { text: 'OK', style: 'cancel' },
            { text: 'Upgrade', onPress: () => router.push('/(kids)/settings') },
          ]
        );
      } else {
        Alert.alert(
          'Scan Failed',
          'Unable to find product information. Please try scanning again or check your internet connection.',
          [
            { text: 'Try Again', onPress: () => setScannedBarcode(null) },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      }
    } finally {
      setIsScanning(false);
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  const resetScan = () => {
    setScannedBarcode(null);
    setIsScanning(false);
  };

  return (
    <ThemedView style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        onBarcodeScanned={handleBarcodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
        }}
      >
        {/* Scanning Overlay */}
        <ThemedView style={styles.overlay}>
          {/* Top Section */}
          <ThemedView style={styles.topSection}>
            <ThemedText style={styles.instructionText} fontSize={theme.fontSize18} fontWeight="medium">
              {isScanning ? 'Scanning...' : 'Point camera at barcode'}
            </ThemedText>
          </ThemedView>

          {/* Scanning Frame */}
          <ThemedView style={styles.scanningFrame}>
            <ThemedView style={[styles.corner, styles.topLeft]} />
            <ThemedView style={[styles.corner, styles.topRight]} />
            <ThemedView style={[styles.corner, styles.bottomLeft]} />
            <ThemedView style={[styles.corner, styles.bottomRight]} />
          </ThemedView>

          {/* Bottom Section */}
          <ThemedView style={styles.bottomSection}>
            <ThemedView style={styles.controls}>
              <KidsIconButton
                name="camera-reverse"
                onPress={toggleCameraFacing}
                style={styles.controlButton}
                disabled={isScanning}
              />
              
              {scannedBarcode && (
                <KidsButton
                  title="Scan Again"
                  onPress={resetScan}
                  style={styles.scanAgainButton}
                  disabled={isScanning}
                />
              )}
            </ThemedView>
          </ThemedView>
        </ThemedView>
      </CameraView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.space24,
    gap: theme.space16,
  },
  permissionTitle: {
    textAlign: 'center',
    marginBottom: theme.space8,
  },
  permissionText: {
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: theme.space16,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topSection: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: theme.space24,
  },
  instructionText: {
    color: 'white',
    textAlign: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: theme.space16,
    paddingVertical: theme.space8,
    borderRadius: theme.borderRadius12,
  },
  scanningFrame: {
    width: width * 0.7,
    height: width * 0.7 * 0.6, // Rectangular frame for barcode
    alignSelf: 'center',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: 'white',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  bottomSection: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: theme.space24,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.space16,
  },
  controlButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scanAgainButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
});
