import React, {useState} from 'react';
import {StyleSheet} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import {useAppTheme} from '../../contexts/ThemeContext';
import {useTranslation} from 'react-i18next';
import ThemedView from '../themed/ThemedView';

type TDropdowndata = {name: string; value: string};

const LocationDropDown = ({
  data,
  value,
  onChange,
}: {
  data: TDropdowndata[];
  value: string;
  onChange: (...event: any[]) => void;
}) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('profile');
  const [isFocused, setIsFocused] = useState(false);

  return (
    <ThemedView>
      <Dropdown
        value={value ? value : null}
        data={
          data?.map(item => ({
            value: item.value,
            name: item.name,
          })) || []
        }
        placeholder={'Germany'}
        labelField="name"
        valueField="value"
        onChange={item => {
          onChange(item.value);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={[
          styles.dropdown,
          {
            backgroundColor: theme.colors.neutralLight,
            borderColor: theme.colors.primary,
          },
          // isFocused && styles.dropdownOnFocus,
        ]}
        containerStyle={[
          styles.dropdownContainer,
          {backgroundColor: theme.colors.neutralLight},
        ]}
        iconStyle={[{tintColor: theme.colors.primary}]}
        selectedTextStyle={[
          styles.dropdownText,
          {color: theme.colors.neutralDark},
        ]}
        placeholderStyle={[
          styles.dropdownText,
          {color: theme.colors.neutralDark},
        ]}
        itemTextStyle={[styles.dropdownText, {color: theme.colors.placeholder}]}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    width: 110,
    maxWidth: 200,
    alignItems: 'center',
    paddingLeft: 5,
    marginTop: -8,
  },
  dropdownContainer: {
    borderRadius: 10,
  },
  dropdownText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
  // dropdownOnFocus: {borderWidth: 2},
});

export default LocationDropDown;
