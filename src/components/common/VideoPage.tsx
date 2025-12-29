import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet,
    Dimensions,
    TouchableOpacity,
    View,
    Pressable,
} from 'react-native';
import { IVideoStorage } from '../../types/video.type';
import Video, { VideoRef } from 'react-native-video';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import ThemedView from '../themed/ThemedView';
import BackButton from '../buttons/BackButton';
import { useAppTheme } from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';

const { width, height } = Dimensions.get('window');

interface VideoPageProps {
    video: IVideoStorage;
    isActive: boolean;
    index: number;
    total: number;
    onClose: () => void;
    isMuted: boolean;
    toggleMute: () => void;
}

const VideoPage = ({
    video,
    isActive,
    index,
    total,
    onClose,
    isMuted,
    toggleMute,
}: VideoPageProps) => {
    const [isPaused, setIsPaused] = useState<boolean>(true);
    const [currentTime, setCurrentTime] = useState<number>(0);
    const [duration, setDuration] = useState<number>(0);
    const [showControls, setShowControls] = useState<boolean>(true);
    const [isBuffering, setIsBuffering] = useState<boolean>(false);
    const [isSeeking, setIsSeeking] = useState<boolean>(false);

    const { theme } = useAppTheme();
    const videoRef = useRef<VideoRef>(null);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const sliderContainerRef = useRef<View>(null);

    // Sync global Play/Pause with Active State
    useEffect(() => {
        console.log(`[VideoPage ${index}] isActive changed to:`, isActive);
        if (isActive) {
            setIsPaused(false);
            setShowControls(true);
            startControlsTimeout();
        } else {
            console.log(`[VideoPage ${index}] Pausing because inactive`);
            setIsPaused(true);
            if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        }
    }, [isActive]);

    // Handle Controls Timeout
    useEffect(() => {
        if (showControls && !isPaused && isActive) {
            startControlsTimeout();
        }
    }, [showControls, isPaused, isActive]);

    const startControlsTimeout = () => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
        controlsTimeoutRef.current = setTimeout(() => {
            // console.log(`[VideoPage ${index}] Hiding controls due to timeout`);
            setShowControls(false);
        }, 3000);
    };

    const showControlsWithTimeout = () => {
        console.log(`[VideoPage ${index}] Showing controls`);
        setShowControls(true);
        if (!isPaused) startControlsTimeout();
    };

    const togglePlayPause = () => {
        console.log(`[VideoPage ${index}] Toggle Play/Pause. Current isPaused: ${isPaused}`);
        setIsPaused(!isPaused);
        showControlsWithTimeout();
    };

    const handleSeek = (time: number) => {
        console.log(`[VideoPage ${index}] Seeking to: ${time}, Ref valid: ${!!videoRef.current}`);
        if (videoRef.current) {
            videoRef.current.seek(time);
            setCurrentTime(time);
            // Don't set isSeeking(false) immediately. Wait for onSeek or timeout.
            // setIsSeeking(false); 
            showControlsWithTimeout();

            // Safety timeout in case onSeek doesn't fire
            setTimeout(() => {
                setIsSeeking(false);
            }, 1000);
        } else {
            console.warn(`[VideoPage ${index}] Seek failed: videoRef is null`);
        }
    };

    const skipForward = () => {
        console.log(`[VideoPage ${index}] Skip Forward clicked`);
        handleSeek(Math.min(currentTime + 10, duration));
    };
    const skipBackward = () => {
        console.log(`[VideoPage ${index}] Skip Backward clicked`);
        handleSeek(Math.max(currentTime - 10, 0));
    };

    // Video Callbacks
    const onProgress = (data: any) => {
        // console.log(`[VideoPage ${index}] Progress: ${data.currentTime} (Seeking: ${isSeeking})`);
        if (!isSeeking) setCurrentTime(data.currentTime);
    };

    const onLoad = (data: any) => {
        console.log(`[VideoPage ${index}] Video Loaded. Duration: ${data.duration}`);
        setDuration(data.duration);
        setIsBuffering(false);
    };

    const onSeek = (data: any) => {
        console.log(`[VideoPage ${index}] Seek Completed. Time: ${data.currentTime}`);
        setCurrentTime(data.currentTime);
        setIsSeeking(false);
    };

    const onEnd = () => {
        console.log(`[VideoPage ${index}] Video Ended`);
        setIsPaused(true);
        setShowControls(true);
        setCurrentTime(duration);
    };

    // Slider Touch Handling
    const handleSliderTouch = (event: any) => {
        console.log(`[VideoPage ${index}] Slider Touch Start`);
        setIsSeeking(true);
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);

        sliderContainerRef.current?.measure((x, y, w, h, pageX, pageY) => {
            const touchX = event.nativeEvent.pageX - pageX;
            const percentage = Math.max(0, Math.min(touchX / w, 1));
            const time = percentage * duration;
            setCurrentTime(time);
        });
    };

    const handleSliderRelease = (event: any) => {
        console.log(`[VideoPage ${index}] Slider Release`);
        sliderContainerRef.current?.measure((x, y, w, h, pageX, pageY) => {
            const touchX = event.nativeEvent.pageX - pageX;
            const percentage = Math.max(0, Math.min(touchX / w, 1));
            handleSeek(percentage * duration);
        });
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <Pressable style={styles.videoPageContainer} onPress={() => setShowControls(!showControls)}>
            <Video
                ref={videoRef}
                source={{ uri: video.secure_url }}
                style={styles.fullscreenVideo}
                resizeMode="contain"
                paused={!isActive || isPaused}
                repeat={true}
                controls={false}
                muted={isMuted}
                onProgress={onProgress}
                onLoad={onLoad}
                onSeek={onSeek}
                onBuffer={(data) => setIsBuffering(data.isBuffering)}
                onEnd={onEnd}
            />

            {showControls && (
                <ThemedView style={styles.controlsOverlay} pointerEvents="box-none">
                    <ThemedView style={styles.topBar}>
                        <BackButton onPress={onClose} />
                    </ThemedView>

                    {/* Center Controls */}
                    <ThemedView style={styles.centerControls} pointerEvents="box-none">
                        <TouchableOpacity onPress={skipBackward} style={styles.skipButton}>
                            <MaterialIcon name="replay-10" color="#FFFFFF" size={40} />
                        </TouchableOpacity>

                        <TouchableOpacity onPress={togglePlayPause} style={styles.centerPlayButton}>
                            <MaterialCommunityIcon
                                name={isPaused ? 'play-circle' : 'pause-circle'}
                                color="#FFFFFF"
                                size={72}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity onPress={skipForward} style={styles.skipButton}>
                            <MaterialIcon name="forward-10" color="#FFFFFF" size={40} />
                        </TouchableOpacity>
                    </ThemedView>

                    {/* Bottom Controls */}
                    <ThemedView style={styles.bottomControlsContainer}>
                        <ThemedView style={styles.progressBar}>
                            <ThemedText style={styles.timeText} lightColor={theme.colors.neutralLight}>
                                {formatTime(currentTime)}
                            </ThemedText>

                            <View
                                ref={sliderContainerRef}
                                style={styles.sliderContainer}
                                onStartShouldSetResponder={() => true}
                                onMoveShouldSetResponder={() => true}
                                onStartShouldSetResponderCapture={() => true}
                                onMoveShouldSetResponderCapture={() => true}
                                onResponderGrant={handleSliderTouch}
                                onResponderMove={handleSliderTouch}
                                onResponderRelease={handleSliderRelease}
                            >
                                <ThemedView style={styles.sliderTrack}>
                                    <ThemedView
                                        style={[
                                            styles.sliderProgress,
                                            { width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }
                                        ]}
                                        lightColor={theme.colors.neutralLight}
                                    />
                                    <ThemedView
                                        style={[
                                            styles.sliderThumb,
                                            { left: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }
                                        ]}
                                        lightColor={theme.colors.neutralLight}
                                    />
                                </ThemedView>
                            </View>

                            <ThemedText style={styles.timeText} lightColor={theme.colors.neutralLight}>
                                {formatTime(duration)}
                            </ThemedText>
                        </ThemedView>

                        <ThemedView style={styles.controlButtonsRow}>
                            <TouchableOpacity onPress={toggleMute} style={styles.controlButton}>
                                <MaterialCommunityIcon
                                    name={isMuted ? 'volume-off' : 'volume-high'}
                                    color="#FFFFFF"
                                    size={28}
                                />
                            </TouchableOpacity>

                            <ThemedText style={styles.videoCounter} lightColor={theme.colors.neutralLight}>
                                {index + 1} / {total}
                            </ThemedText>
                        </ThemedView>
                    </ThemedView>
                </ThemedView>
            )}

            {isBuffering && !isPaused && (
                <View style={styles.loadingContainer}>
                    <MaterialCommunityIcon name="loading" color="#FFFFFF" size={48} />
                </View>
            )}
        </Pressable>
    );
};

const styles = StyleSheet.create({
    videoPageContainer: {
        width: width,
        height: height,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'black',
    },
    fullscreenVideo: {
        width: width,
        height: height,
    },
    controlsOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
        justifyContent: 'space-between',
    },
    topBar: {
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    centerControls: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 40,
        marginTop: 45,
    },
    skipButton: { padding: 12 },
    centerPlayButton: { padding: 12 },
    bottomControlsContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    progressBar: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    sliderContainer: {
        flex: 1,
        marginHorizontal: 10,
        height: 40,
        justifyContent: 'center',
    },
    sliderTrack: {
        height: 4,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        borderRadius: 2,
        position: 'relative',
        justifyContent: 'center',
    },
    sliderProgress: {
        height: 4,
        borderRadius: 2,
        position: 'absolute',
        left: 0, top: 0,
    },
    sliderThumb: {
        position: 'absolute',
        width: 16, height: 16,
        borderRadius: 8,
        top: -6, marginLeft: -8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
    timeText: {
        fontSize: 13,
        fontWeight: '600',
        minWidth: 45,
        textAlign: 'center',
    },
    controlButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    controlButton: { padding: 8 },
    videoCounter: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    loadingContainer: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
    },
});

export default VideoPage;
