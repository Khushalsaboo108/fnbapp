import React, {useState} from 'react';
import {StyleSheet} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedText from '../themed/ThemedText';
import ThemedView from '../themed/ThemedView';

type TDropdowndata = {name: string; value: string | null};

type TCustomDropdownProps = {
  data: TDropdowndata[];
  value: string | null;
  onChange: (value: string | null) => void;
  label?: string;
  placeholder?: string;
};

const CustomDropdown = ({
  data,
  value,
  onChange,
  label,
  placeholder,
}: TCustomDropdownProps) => {
  const {theme} = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <ThemedView style={styles.container}>
      {label && (
        <ThemedText lightColor={theme.colors.neutralDark} style={styles.label}>
          {label}
        </ThemedText>
      )}
      <Dropdown
        value={value ? value : null}
        data={data.map(item => ({
          value: item.value,
          name: item.name,
        }))}
        labelField="name"
        valueField="value"
        onChange={item => onChange(item.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder ? placeholder : undefined}
        style={[
          styles.dropdown,
          {backgroundColor: theme.colors.neutralLight},
          isFocused && {borderColor: theme.colors.primary},
        ]}
        containerStyle={[
          styles.dropdownContainer,
          {backgroundColor: theme.colors.neutralLight},
        ]}
        selectedTextStyle={[
          styles.dropdownText,
          {color: theme.colors.neutralDark},
        ]}
        placeholderStyle={[
          styles.dropdownText,
          {color: theme.colors.placeholder},
        ]}
        itemTextStyle={[styles.dropdownText, {color: theme.colors.placeholder}]}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    paddingLeft: 10,
  },
  dropdown: {
    height: 64,
    padding: 16,
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  dropdownContainer: {
    borderRadius: 10,
    marginTop: 0,
  },
  dropdownText: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
});

export default CustomDropdown;
