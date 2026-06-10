import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';

interface TimePickerProps {
  value: string;
  onChange: (time: string) => void;
}

export const TimePicker: React.FC<TimePickerProps> = ({ value, onChange }) => {
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [isPM, setIsPM] = useState(true);
  const [hasValue, setHasValue] = useState(false);

  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':');
      const hNum = parseInt(h);
      setMinute(m);
      setIsPM(hNum >= 12 && hNum !== 0);
      const displayHour = hNum === 0 ? 12 : (hNum > 12 ? hNum - 12 : hNum);
      setHour(String(displayHour));
      setHasValue(true);
    } else {
      setHour('');
      setMinute('');
      setHasValue(false);
    }
  }, [value]);

  const getFinalTime = (h: string, m: string, pm: boolean) => {
    let hNum = parseInt(h) || 12;
    if (pm && hNum !== 12) hNum += 12;
    if (!pm && hNum === 12) hNum = 0;
    return `${String(hNum).padStart(2, '0')}:${m.padStart(2, '0')}`;
  };

  const handleHourChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setHour(cleaned);
    setHasValue(cleaned.length > 0);
    if (cleaned.length > 0 && minute.length > 0) {
      const finalTime = getFinalTime(cleaned, minute, isPM);
      onChange(finalTime);
    } else if (cleaned.length === 0 && minute.length === 0) {
      onChange('');
    }
  };

  const handleMinuteChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setMinute(cleaned);
    setHasValue(hour.length > 0 && cleaned.length > 0);
    if (hour.length > 0 && cleaned.length > 0) {
      const finalTime = getFinalTime(hour, cleaned, isPM);
      onChange(finalTime);
    } else if (cleaned.length === 0 && hour.length === 0) {
      onChange('');
    }
  };

  const handlePeriodChange = (newIsPM: boolean) => {
    setIsPM(newIsPM);
    if (hour.length > 0 && minute.length > 0) {
      const finalTime = getFinalTime(hour, minute, newIsPM);
      onChange(finalTime);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.clock}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={hour}
            onChangeText={handleHourChange}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="--"
            placeholderTextColor="#cbd5e1"
          />
          <Text style={styles.label}>hour</Text>
        </View>

        <Text style={styles.colon}>:</Text>

        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={minute}
            onChangeText={handleMinuteChange}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="--"
            placeholderTextColor="#cbd5e1"
          />
          <Text style={styles.label}>min</Text>
        </View>
      </View>

      <View style={styles.periodRow}>
        <TouchableOpacity
          style={[
            styles.periodItem,
            !isPM && styles.periodItemSelected,
          ]}
          onPress={() => handlePeriodChange(false)}
        >
          <Text style={[
            styles.periodText,
            !isPM && styles.periodTextSelected,
          ]}>AM</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.periodItem,
            isPM && styles.periodItemSelected,
          ]}
          onPress={() => handlePeriodChange(true)}
        >
          <Text style={[
            styles.periodText,
            isPM && styles.periodTextSelected,
          ]}>PM</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 20,
  },
  clock: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputWrapper: {
    alignItems: 'center',
  },
  input: {
    fontSize: 48,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
    minWidth: 80,
    padding: 0,
  },
  label: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    textTransform: 'lowercase',
  },
  colon: {
    fontSize: 48,
    fontWeight: '300',
    color: '#94a3b8',
    marginHorizontal: 16,
    marginTop: -24,
  },
  periodRow: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  periodItem: {
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#f1f5f9',
  },
  periodItemSelected: {
    backgroundColor: '#3b82f6',
  },
  periodText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#94a3b8',
  },
  periodTextSelected: {
    color: 'white',
  },
});

export default TimePicker;
