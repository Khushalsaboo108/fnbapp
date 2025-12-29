import React, {useCallback, useEffect, useState, useRef} from 'react';
import {
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
} from 'react-native';
import ThemedSafeArea from '../components/themed/ThemedSafeArea';
import ThemedView from '../components/themed/ThemedView';
import CustomButton from '../components/common/Button';
import ThemedText from '../components/themed/ThemedText';
import CommonHeader from '../components/common/CommonHeader';
import {useAppTheme} from '../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import {showToast} from '../utils/functions';
import AuthFooter from '../components/common/AuthFooter';
import {FlowersService} from '../services/flowers-api.service';
import {SwrConf} from '../configs/swr-fetcher';
import useSWR from 'swr';
import * as RNIap from 'react-native-iap';
import {Purchase, Product} from 'react-native-iap';
import {
  NavigationProp,
  ParamListBase,
  useFocusEffect,
  RouteProp,
  useRoute,
} from '@react-navigation/native';
import {productIds} from '../constants/const';
import {TPurchasePayload} from '../types/flower-api.type';
import {mutate as globalMutate} from 'swr';
import {CommonFlowerIcon} from '../assets/images';

interface VerifyReceiptResponse {
  verified: boolean;
  error?: string;
}

type FlowersRouteParams = {
  fromScreen?: string;
};

const Flowers = ({navigation}: {navigation: NavigationProp<ParamListBase>}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('flowers');
  const route = useRoute<RouteProp<{Flowers: FlowersRouteParams}, 'Flowers'>>();
  const fromScreen = route.params?.fromScreen;

  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [availableProducts, setAvailableProducts] = useState<Product[]>([]);

  const processedTransactionIds = useRef(new Set<string>());

  const {data, mutate} = useSWR(
    SwrConf.Flowers.count.key,
    FlowersService.getFlowersCount,
  );

  useEffect(() => {
    const initIAP = async () => {
      try {
        const result = await RNIap.initConnection();
        console.log('🔗 IAP Connection Result:', result);

        const products: Product[] = await RNIap.getProducts({skus: productIds});
        console.log('📦 Products fetched:', products);
        
        if (products.length === 0) {
          console.warn(
            '⚠️ No products found. Check product IDs & App Store Connect settings.',
          );
        }
        setAvailableProducts(products);
      } catch (err) {
        console.error('⚠️ Error initializing IAP:', err);
      } finally {
        if (data !== undefined) {
          setIsInitialLoading(false);
        }
      }
    };
    initIAP();

    const purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(
      async (purchase: Purchase) => {
        // Prevent duplicate processing for BOTH platforms
        if (
          purchase.transactionId &&
          processedTransactionIds.current.has(purchase.transactionId)
        ) {
          console.log('⚠️ Transaction already processed, skipping:', purchase.transactionId);
          // Still finish transaction for iOS to clear the queue
          if (Platform.OS === 'ios') {
            await RNIap.finishTransaction({purchase, isConsumable: true});
          }
          return;
        }

        try {
          setIsLoading(true);
          
          if (purchase.transactionId) {
            processedTransactionIds.current.add(purchase.transactionId);
          }

          // iOS: Verify receipt before processing
          if (Platform.OS === 'ios') {
            const rawReceipt = await RNIap.getReceiptIOS({});
            if (!rawReceipt) throw new Error('❌ No receipt found');
            
            const verifyResult = (await FlowersService.verifyAppleReceipt(
              rawReceipt,
            )) as VerifyReceiptResponse;
            
            if (!verifyResult.verified) {
              throw new Error(
                `❌ Receipt verification failed: ${
                  verifyResult.error ?? 'Unknown'
                }`,
              );
            }
            console.log('✅ iOS: Receipt verified successfully');
          }

          // Android: Finish transaction immediately (acknowledge purchase)
          if (Platform.OS === 'android') {
            await RNIap.finishTransaction({purchase, isConsumable: true});
            console.log('✅ Android: Transaction consumed successfully');
          }

          // Process for both platforms
          const payload: TPurchasePayload = {
            productId: purchase.productId,
            transactionId: purchase.transactionId!,
            transactionDate: purchase.transactionDate?.toString(),
            quantity: 1,
            transactionReceipt: purchase.transactionReceipt,
          };

          await FlowersService.addFlowers(payload);
          await globalMutate(SwrConf.Flowers.count.key);

          // iOS: Finish transaction after backend confirmation
          if (Platform.OS === 'ios') {
            await RNIap.finishTransaction({purchase, isConsumable: true});
            console.log('✅ iOS: Transaction finished successfully');
          }

          showToast('success', 'Your flowers have been added!');
          
        } catch (error: any) {
          console.error('❌ Purchase Error:', error);
          
          // Remove from processed set on error so it can be retried
          if (purchase.transactionId) {
            processedTransactionIds.current.delete(purchase.transactionId);
          }
          
          // Don't show error for "already consumed" on Android
          if (Platform.OS === 'android' && error.message?.includes('Item not owned')) {
            console.log('ℹ️ Safe ignore: Item already consumed on Android');
            return;
          }
          
          showToast('error', 'Failed to add flowers');
        } finally {
          setIsLoading(false);
        }
      },
    );

    const purchaseErrorSubscription = RNIap.purchaseErrorListener(error => {
      console.error(
        '❌ Purchase error object:',
        JSON.stringify(error, null, 2),
      );
      
      // Don't show error if user cancelled
      if (error.code === 'E_USER_CANCELLED') {
        console.log('ℹ️ User cancelled the purchase');
      } else {
        console.log('Error', `Purchase failed: ${error.code} - ${error.message}`);
      }
      
      setIsLoading(false);
    });

    return () => {
      purchaseUpdateSubscription.remove();
      purchaseErrorSubscription.remove();
      RNIap.endConnection();
    };
  }, [data]);

  const handleAddFlowers = async () => {
    if (availableProducts.length === 0) {
      showToast('error', 'No products available for purchase.');
      return;
    }

    console.log('🌸 Add Flowers button pressed');
    setIsLoading(true);
    
    try {
      const productId = availableProducts[0].productId;
      console.log('💳 Initiating purchase for productId:', productId);

      if (Platform.OS === 'android') {
        // Android requires 'skus' as an array
        await RNIap.requestPurchase({
          skus: [productId],
        });
      } else {
        // iOS requires 'sku' as a string
        await RNIap.requestPurchase({
          sku: productId,
          andDangerouslyFinishTransactionAutomaticallyIOS: false,
        });
      }
    } catch (error: any) {
      console.error('❌ Purchase request failed:', error);
      
      // Don't show error if user cancelled
      if (error.code !== 'E_USER_CANCELLED') {
        showToast('error', 'Failed to make purchase');
      }
      
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      mutate();
    }, [mutate]),
  );

  useEffect(() => {
    if (data !== undefined && availableProducts.length > 0) {
      setIsInitialLoading(false);
    }
  }, [data, availableProducts]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const productInfo =
    availableProducts.length > 0 ? availableProducts[0] : null;
  const productTitle = productInfo?.title;
  const productPrice = productInfo?.localizedPrice;

  return (
    <KeyboardAvoidingView
      style={styles.navigation}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      {(isLoading || isInitialLoading) && (
        <ThemedView style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </ThemedView>
      )}
      <ThemedView style={{flex: 1}} lightColor={theme.colors.background}>
        <CommonHeader headerText={t('title')} onBackPress={handleBackPress} />
        <ThemedSafeArea style={styles.container}>
          <ThemedView style={styles.titleContainer}>
            <ThemedText
              style={styles.title}
              lightColor={theme.colors.neutralDark}>
              {t('yourFlowers')}: {data?.totalFlowers ?? '--'}
            </ThemedText>
          </ThemedView>
          <ThemedView style={styles.flowerImageContainer}>
            <Image source={CommonFlowerIcon} style={styles.flowerImage} />
          </ThemedView>
          <ThemedView
            style={styles.purchaseCard}
            lightColor={theme.colors.neutralLight}>
            {productTitle && productPrice ? (
              <ThemedView style={styles.productInfoContainer}>
                <ThemedText
                  style={styles.productTitle}
                  lightColor={theme.colors.text}>
                  {productTitle}
                </ThemedText>
                <ThemedText
                  style={styles.productPrice}
                  lightColor={theme.colors.primary}>
                  {productPrice}
                </ThemedText>
              </ThemedView>
            ) : (
              <ThemedText
                style={styles.productTitle}
                lightColor={theme.colors.disabled}>
                {isInitialLoading ? t('loadingProducts') : t('noProducts')}
              </ThemedText>
            )}

            <CustomButton
              title={t('addFlowers')}
              onPress={handleAddFlowers}
              disabled={!productPrice || isLoading}
            />

            <ThemedText
              style={styles.subtitle}
              lightColor={theme.colors.disabled}>
              {t('note')}
            </ThemedText>
          </ThemedView>

          <AuthFooter footerText="" handleOnPress={() => null} linkText="" />
        </ThemedSafeArea>
      </ThemedView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  navigation: {
    flex: 1,
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  container: {
    flex: 1,
    width: '90%',
    margin: 'auto',
    gap: 24,
  },
  titleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
    zIndex: 1,
  },
  purchaseCard: {
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    gap: 16,
    alignItems: 'center',
  },
  flowerImageContainer: {
    alignItems: 'center',
  },
  flowerImage: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  productInfoContainer: {
    gap: 4,
    alignItems: 'center',
  },
  productTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
  },
});

export default Flowers;