import React from 'react';
import {StyleSheet} from 'react-native';
import RangeSlider from 'rn-range-slider';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';

interface CustomSingleSliderProps {
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  label: string;
}

const CustomSingleSlider: React.FC<CustomSingleSliderProps> = ({
  min,
  max,
  value,
  onChange,
  label,
}) => {
  const {theme} = useAppTheme();

  const handleValueChange = (low: number) => {
    if (low !== value) {
      onChange(low);
    }
  };

  return (
    <ThemedView
      style={[styles.wrapper, {backgroundColor: theme.colors.neutralLight}]}>
      <ThemedView style={styles.container}>
        <ThemedText style={[styles.label, {color: theme.colors.text}]}>
          {label}
        </ThemedText>
        <RangeSlider
          min={min}
          max={max}
          step={1}
          low={value}
          disableRange={true}
          onValueChanged={handleValueChange}
          renderThumb={() => (
            <ThemedView
              style={styles.thumb}
              lightColor={theme.colors.primary}
              darkColor={theme.colors.primary}
            />
          )}
          renderRail={() => (
            <ThemedView
              style={styles.rail}
              lightColor={theme.colors.lightGrey}
              darkColor={theme.colors.primary}
            />
          )}
          renderRailSelected={() => (
            <ThemedView
              style={styles.railSelected}
              lightColor={theme.colors.primary}
              darkColor={theme.colors.primary}
            />
          )}
        />
        <ThemedView style={styles.valueContainer}>
          <ThemedText
            lightColor={theme.colors.neutralDark}
            style={styles.value}>
            {value}
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  container: {
    marginVertical: 20,
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
    fontFamily: 'Poppins-Medium',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  rail: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  railSelected: {
    height: 4,
    borderRadius: 2,
  },
  valueContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  value: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
});

export default CustomSingleSlider;
