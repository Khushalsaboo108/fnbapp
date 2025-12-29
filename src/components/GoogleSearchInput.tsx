import React from 'react';
import {
  GooglePlacesAutocomplete,
  Styles,
} from 'react-native-google-places-autocomplete';
import {useAppTheme} from '../contexts/ThemeContext';
import {LatLng} from 'react-native-maps';
import {GOOGLE_MAPS_API_KEY} from '../constants/const';
import ThemedView from './themed/ThemedView';
import LabelIcon from 'react-native-vector-icons/FontAwesome6';
import {StyleSheet} from 'react-native';
import ThemedText from './themed/ThemedText';

type TGoogleSearchInput = {
  setMarkerPosition: React.Dispatch<React.SetStateAction<LatLng | null>>;
  placeholder?: string;
  mode?: 'translucent' | 'standard';
  label?: string;
  labelIcon?: string;
  value?: string;
  style?: Object | Partial<Styles> | undefined;
  onChange?: (...event: any[]) => void;
  onAddressSelect?: (venue: string, address: string) => void;
};

const GoogleSearchInput = ({
  setMarkerPosition,
  placeholder = 'Search',
  mode = 'standard',
  label,
  labelIcon,
  value,
  style,
  onChange,
  onAddressSelect,
}: TGoogleSearchInput) => {
  const {theme} = useAppTheme();
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <ThemedView style={[styles.container, style]}>
      {label && (
        <ThemedView style={styles.labelContainer}>
          {labelIcon && (
            <LabelIcon
              name={labelIcon}
              size={16}
              color={theme.colors.primary}
              style={styles.labelIcon}
            />
          )}
          <ThemedText
            lightColor={theme.colors.neutralDark}
            style={styles.label}>
            {label}
          </ThemedText>
        </ThemedView>
      )}
      <GooglePlacesAutocomplete
        placeholder={placeholder}
        minLength={2}
        fetchDetails={true}
        listViewDisplayed={'auto'}
        enablePoweredByContainer={false}
        debounce={200}
        disableScroll
        onPress={(_, details = null) => {
          if (details) {
            const venue = details.name;
            const address = details.formatted_address;

            details?.geometry?.location?.lat &&
              details?.geometry?.location?.lng &&
              setMarkerPosition({
                latitude: details.geometry.location.lat,
                longitude: details.geometry.location.lng,
              });

            if (venue && address) {
              onAddressSelect?.(venue, address);
            }
          }
        }}
        onFail={error => {
          console.error('Places API Error: ', error);
        }}
        query={{
          key: GOOGLE_MAPS_API_KEY,
          language: 'en',
        }}
        textInputProps={{
          placeholderTextColor: theme.colors.placeholder,
          onFocus: () => setIsFocused(true),
          onBlur: () => setIsFocused(false),
          value: value,
          onChange: e => onChange?.(e.nativeEvent.text),
        }}
        styles={
          mode === 'translucent'
            ? {
                textInputContainer: {
                  width: '90%',
                  opacity: 0.8,
                  marginHorizontal: 'auto',
                },
                textInput: {
                  height: 64,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                  fontSize: 16,
                  fontFamily: 'Poppins-Medium',
                  color: theme.colors.neutralDark,
                },
                listView: {
                  width: '90%',
                  borderRadius: 10,
                  opacity: 0.8,
                  marginHorizontal: 'auto',
                },
                description: {
                  color: theme.colors.neutralDark,
                  fontSize: 14,
                  fontFamily: 'Poppins-Regular',
                },
              }
            : {
                textInputContainer: {
                  width: '100%',
                },
                textInput: {
                  height: 64,
                  paddingHorizontal: 20,
                  borderRadius: 10,
                  fontSize: 16,
                  fontFamily: 'Poppins-Medium',
                  borderWidth: 2,
                  borderColor: isFocused
                    ? theme.colors.primary
                    : theme.colors.stroke,
                  color: theme.colors.neutralDark,
                },
                listView: {
                  width: '100%',
                  borderRadius: 10,
                },
                description: {
                  color: theme.colors.neutralDark,
                  fontSize: 14,
                  fontFamily: 'Poppins-Regular',
                },
              }
        }
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    width: '100%',
  },
  labelContainer: {
    flexDirection: 'row',
    width: '90%',
    gap: 12,
    alignItems: 'center',
    paddingLeft: 10,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  labelIcon: {
    marginBottom: 4,
  },
});

export default GoogleSearchInput;
