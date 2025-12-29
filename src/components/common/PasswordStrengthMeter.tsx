import React, {useCallback, useMemo, useState} from 'react';
import {Pressable, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {PASSWORD_RULES, STRENGTH_COLORS} from '../../constants/const';
import {getStrengthLevel} from '../../utils/functions';
import {useAppTheme} from '../../contexts/ThemeContext';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';

interface IPasswordStrengthMeterProps {
  password: string;
}

const PasswordStrengthMeter: React.FC<IPasswordStrengthMeterProps> = React.memo(
  ({password}) => {
    const {theme} = useAppTheme();
    const [showTooltip, setShowTooltip] = useState(false);

    const criteria = useMemo(
      () => ({
        hasUpperCase: /[A-Z]/.test(password),
        hasLowerCase: /[a-z]/.test(password),
        hasNumber: /\d/.test(password),
        hasSpecialChar: /\W/.test(password),
        length:
          password.length >= PASSWORD_RULES.minLength.value &&
          password.length <= PASSWORD_RULES.maxLength.value,
      }),
      [password],
    );

    const conditionsMet = useMemo(
      () => Object.values(criteria).filter(Boolean).length,
      [criteria],
    );
    const strength = useMemo(
      () => getStrengthLevel(conditionsMet),
      [conditionsMet],
    );
    const strengthBarWidth = useMemo(
      () => (conditionsMet / Object.keys(criteria).length) * 100,
      [conditionsMet, criteria],
    );

    const tooltipContent = useMemo(
      () => (
        <ThemedView>
          <ThemedText
            lightColor={theme.colors.text}
            style={styles.tooltipTitle}>
            Password Requirements:
          </ThemedText>
          <ThemedText style={styles.tooltipText}>
            <ThemedText
              style={{
                color: criteria.length
                  ? theme.colors.success
                  : theme.colors.error,
              }}>
              {PASSWORD_RULES.minLength.message}
            </ThemedText>
          </ThemedText>
          {Object.entries(PASSWORD_RULES.validate).map(([key, validator]) => (
            <ThemedText key={key} style={styles.tooltipText}>
              <ThemedText
                style={{
                  color: criteria[key as keyof typeof criteria]
                    ? theme.colors.success
                    : theme.colors.error,
                }}>
                {typeof validator === 'function'
                  ? validator('').toString()
                  : 'Invalid validation rule'}
              </ThemedText>
            </ThemedText>
          ))}
        </ThemedView>
      ),
      [criteria, theme.colors.error, theme.colors.success, theme.colors.text],
    );

    const toggleTooltip = useCallback(() => {
      setShowTooltip(prev => !prev);
    }, []);

    return (
      <ThemedView style={styles.container}>
        <ThemedView style={styles.headerRow}>
          <ThemedView
            lightColor={theme.colors.neutralLight}
            style={[
              styles.strengthBarContainer,
              {borderColor: theme.colors.stroke},
            ]}>
            <ThemedView
              style={[
                styles.strengthBarProgress,
                {
                  width: `${strengthBarWidth}%`,
                  backgroundColor: STRENGTH_COLORS[strength],
                },
              ]}
            />
          </ThemedView>
          <TouchableOpacity
            onPress={toggleTooltip}
            style={[
              styles.iconContainer,
              {backgroundColor: theme.colors.lightGrey},
            ]}>
            <Icon
              name="information-variant"
              size={18}
              color={theme.colors.neutralDark}
            />
          </TouchableOpacity>
        </ThemedView>

        {showTooltip && (
          <Pressable style={styles.tooltipOverlay} onPress={toggleTooltip}>
            <ThemedView
              lightColor={theme.colors.neutralLight}
              style={styles.tooltipContent}>
              {tooltipContent}
            </ThemedView>
          </Pressable>
        )}
      </ThemedView>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  iconContainer: {
    padding: 6,
    borderRadius: 20,
    elevation: 2,
  },
  tooltipTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 12,
  },
  tooltipText: {
    fontSize: 14,
    marginBottom: 5,
    fontFamily: 'Poppins-Regular',
  },
  strengthBarContainer: {
    flex: 1,
    height: 8,
    borderRadius: 6,
    marginTop: 2,
    borderWidth: 0.8,
    overflow: 'hidden',
  },
  strengthBarProgress: {
    height: '100%',
    borderRadius: 6,
  },
  tooltipOverlay: {
    position: 'absolute',
    top: -100,
    right: 44,
    zIndex: 998,
    width: 290,
  },
  tooltipContent: {
    padding: 32,
    borderRadius: 10,
    maxWidth: '100%',
    elevation: 5,
  },
});

PasswordStrengthMeter.displayName = 'PasswordStrengthMeter';

export default PasswordStrengthMeter;
