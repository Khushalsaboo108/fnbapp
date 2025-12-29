import { NativeAd } from 'react-native-google-mobile-ads';
import { AdConfig } from '../../configs/AdConfig';

interface PreloadedAd {
  ad: NativeAd;
  timestamp: number;
}

class AdPreloadManager {
  private preloadedAds: PreloadedAd[] = [];
  private isPreloading = false;
  private maxPreloadedAds = 2;
  private adExpiryTime = 60 * 60 * 1000;
  private consecutiveFailures = 0;
  private maxConsecutiveFailures = 3;
  private isAdInventoryAvailable = true;
  private lastFailureTime = 0;
  private backoffTime = 5 * 60 * 1000;

  private shouldAttemptPreload(): boolean {
    if (this.consecutiveFailures >= this.maxConsecutiveFailures) {
      const timeSinceLastFailure = Date.now() - this.lastFailureTime;
      if (timeSinceLastFailure < this.backoffTime) {
        console.log(`Backing off from ad requests (${Math.round((this.backoffTime - timeSinceLastFailure) / 1000)}s remaining)`);
        return false;
      } else {
        console.log('Backoff period over, resetting failure count');
        this.consecutiveFailures = 0;
        this.isAdInventoryAvailable = true;
      }
    }

    if (!this.isAdInventoryAvailable) {
      return false;
    }

    return true;
  }

  async preloadAd(): Promise<void> {
    if (this.isPreloading || this.preloadedAds.length >= this.maxPreloadedAds) {
      return;
    }

    if (!this.shouldAttemptPreload()) {
      return;
    }

    this.isPreloading = true;

    try {
      console.log('Requesting native ad...');

      if (require('../../configs/AdConfig').AD_DISPLAY_CONFIG.FORCE_AD_FAILURE) {
        console.warn('⚠️ TESTING MODE: Forcing ad failure');
        throw new Error('Test: Forced ad failure');
      }
      
      const ad = await NativeAd.createForAdRequest(
        AdConfig.nativeAdUnitId,
        {
          requestNonPersonalizedAdsOnly: false,
        }
      );

      if (!ad || !ad.headline) {
        console.warn('Ad loaded but missing headline (no fill)');
        ad?.destroy();
        this.handleAdFailure();
        return;
      }

      this.preloadedAds.push({
        ad,
        timestamp: Date.now(),
      });

      this.consecutiveFailures = 0;
      this.isAdInventoryAvailable = true;
      
      console.log(`Ad preloaded successfully. Total: ${this.preloadedAds.length}`);
    } catch (error: any) {
      console.error('Failed to preload ad:', error?.message || error);
      this.handleAdFailure();
    } finally {
      this.isPreloading = false;
    }
  }

  private handleAdFailure(): void {
    this.consecutiveFailures++;
    this.lastFailureTime = Date.now();
    
    if (this.consecutiveFailures >= this.maxConsecutiveFailures) {
      console.warn(`${this.consecutiveFailures} consecutive ad failures. Ad inventory may be unavailable.`);
      this.isAdInventoryAvailable = false;
    }
  }

  async getPreloadedAd(): Promise<NativeAd | null> {
    this.cleanExpiredAds();

    if (this.preloadedAds.length > 0) {
      const preloadedAd = this.preloadedAds.shift();
      
      if (preloadedAd) {
        console.log(`Using preloaded ad. Remaining: ${this.preloadedAds.length}`);
        this.preloadAd();
        
        return preloadedAd.ad;
      }
    }

    if (!this.shouldAttemptPreload()) {
      console.log('No preloaded ads and inventory unavailable');
      return null;
    }

    console.log('No preloaded ads, attempting fresh load...');
    try {
      if (require('../../configs/AdConfig').AD_DISPLAY_CONFIG.FORCE_AD_FAILURE) {
        console.warn('⚠️ TESTING MODE: Forcing fresh ad failure');
        throw new Error('Test: Forced ad failure');
      }
      const ad = await NativeAd.createForAdRequest(
        AdConfig.nativeAdUnitId,
        {
          requestNonPersonalizedAdsOnly: false,
        }
      );

      if (!ad || !ad.headline) {
        console.warn('Fresh ad missing headline (no fill)');
        ad?.destroy();
        this.handleAdFailure();
        return null;
      }

      this.consecutiveFailures = 0;
      this.isAdInventoryAvailable = true;
      
      this.preloadAd();
      
      return ad;
    } catch (error: any) {
      console.error('Failed to load fresh ad:', error?.message || error);
      this.handleAdFailure();
      return null;
    }
  }

  private cleanExpiredAds(): void {
    const now = Date.now();
    const validAds: PreloadedAd[] = [];

    for (const preloadedAd of this.preloadedAds) {
      if (now - preloadedAd.timestamp < this.adExpiryTime) {
        validAds.push(preloadedAd);
      } else {
        console.log('Destroying expired ad');
        preloadedAd.ad.destroy();
      }
    }

    this.preloadedAds = validAds;
  }

  async initializePreloading(): Promise<void> {
    console.log('Initializing ad preloading...');
    
    for (let i = 0; i < this.maxPreloadedAds; i++) {
      if (!this.shouldAttemptPreload()) {
        console.log('Stopping preload initialization - inventory unavailable');
        break;
      }
      await this.preloadAd();
      if (i < this.maxPreloadedAds - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    console.log(`Initial preload complete. Loaded: ${this.preloadedAds.length} ads`);
  }

  clearAllAds(): void {
    console.log('Clearing all preloaded ads');
    for (const preloadedAd of this.preloadedAds) {
      preloadedAd.ad.destroy();
    }
    this.preloadedAds = [];
  }

  getPreloadedCount(): number {
    return this.preloadedAds.length;
  }

  isAdInventoryHealthy(): boolean {
    return this.isAdInventoryAvailable && this.consecutiveFailures < this.maxConsecutiveFailures;
  }

  reset(): void {
    this.clearAllAds();
    this.consecutiveFailures = 0;
    this.isAdInventoryAvailable = true;
    this.lastFailureTime = 0;
    this.isPreloading = false;
  }
}

export const adPreloadManager = new AdPreloadManager();