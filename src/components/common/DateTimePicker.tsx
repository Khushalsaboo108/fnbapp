import React from 'react';
import DateTimePicker from 'react-native-date-picker';
import {useAppTheme} from '../../contexts/ThemeContext';

type TDateTimePickerProps = {
  mode: 'date' | 'time' | 'datetime' | undefined;
  isFocused: boolean;
  setIsFocused: React.Dispatch<React.SetStateAction<boolean>>;
  date: Date | null;
  onChange: (...event: any[]) => void;
  minDate?: Date | null;
  maxDate?: Date | null;
};

const DateTimePickerDialog = ({
  mode,
  isFocused,
  setIsFocused,
  date,
  onChange,
  minDate,
  maxDate,
}: TDateTimePickerProps) => {
  const {theme} = useAppTheme();

  return (
    <DateTimePicker
      modal
      mode={mode}
      open={isFocused}
      theme="light"
      buttonColor={theme.colors.primary}
      date={date || new Date()}
      minimumDate={minDate ? minDate : undefined}
      maximumDate={maxDate ? maxDate : undefined}
      onConfirm={(selectedDate: Date) => {
        setIsFocused(false);
        onChange(selectedDate);
      }}
      onCancel={() => setIsFocused(false)}
      dividerColor={theme.colors.lightGrey}
    />
  );
};

export default DateTimePickerDialog;
