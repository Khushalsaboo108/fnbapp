import React from 'react';
import ThemedView from '../themed/ThemedView';
import ThemedText from '../themed/ThemedText';
import {useAppTheme} from '../../contexts/ThemeContext';
import {StyleSheet} from 'react-native';
import {Badge} from 'react-native-paper';
import {useTranslation} from 'react-i18next';

type TProps = {
  venue?: string;
  address?: string;
  landmark?: string;
  startTime?: Date;
  endTime?: Date;
};

const EntertainingBadge = ({
  venue,
  address,
  landmark,
  startTime,
  endTime,
}: TProps) => {
  const {theme} = useAppTheme();
  const {t} = useTranslation('userProfile');

  return (
    <ThemedView style={styles.badgeContainer}>
      <ThemedView style={styles.badgeWrapper}>
        <Badge
          style={[styles.badge, {backgroundColor: theme.colors.success}]}
          size={8}
        />
      </ThemedView>
      <ThemedView>
        <ThemedText lightColor={theme.colors.success} style={styles.status}>
          {t('profile.now_entertaining')}
        </ThemedText>
        {venue && (
          <ThemedText lightColor={theme.colors.success} style={styles.status}>
            At {venue}
          </ThemedText>
        )}
        {address && (
          <ThemedText lightColor={theme.colors.success} style={styles.status}>
            {address}
          </ThemedText>
        )}
        {landmark && (
          <ThemedText lightColor={theme.colors.success} style={styles.status}>
            {landmark}
          </ThemedText>
        )}
        {startTime && endTime && (
          <ThemedText lightColor={theme.colors.success} style={styles.status}>
            Time:{' '}
            {new Date(startTime).toLocaleString([], {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            -{' '}
            {new Date(endTime).toLocaleTimeString([], {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </ThemedText>
        )}
      </ThemedView>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  badgeWrapper: {
    justifyContent: 'flex-start',
  },
  badge: {
    marginTop: 6,
  },
  status: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    lineHeight: 20,
    paddingRight: 24,
  },
});

export default EntertainingBadge;
