import React, { useState } from 'react';
import { StatusBar, View, Button, Text, TextInput, Alert, StyleSheet } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { datasource } from './Data.js';

const KEY = 'taskdata';

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 44, backgroundColor: '#0f172a' },
  screenTitle: { fontSize: 21, fontWeight: 'bold', color: '#f8fafc', marginBottom: 8 },
  formCard: { backgroundColor: '#1e293b', borderRadius: 12, borderWidth: 1, borderColor: '#334155', padding: 14 },
  label: { fontSize: 14, fontWeight: 'bold', color: '#e2e8f0', marginTop: 10, marginBottom: 4 },
  input: { borderWidth: 1, borderColor: '#475569', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, fontSize: 15, color: '#f8fafc', backgroundColor: '#0f172a' },
  pickerBox: { borderWidth: 1, borderColor: '#475569', borderRadius: 8, backgroundColor: '#0f172a', overflow: 'hidden' },
  pickerText: { color: '#f8fafc' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: '#475569', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: '#0f172a' },
  dateText: { fontSize: 15, color: '#f8fafc', flex: 1 },
});

const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const isValidTime = (v) => !v || /^([01]\d|2[0-3]):([0-5]\d)$/.test(v);

const Add = ({ navigation, route }) => {
  const [task, setTask] = useState('');
  const [category, setCategory] = useState('School Work');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('');
  const [status, setStatus] = useState('Not Complete');
  const [progress, setProgress] = useState('');

  const getLatest = async () => {
    try {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
      }
    } catch (e) {}
    if (route?.params?.datastring) {
      try {
        const p = JSON.parse(route.params.datastring);
        if (Array.isArray(p) && p.length >= 2) return p;
      } catch (e) {}
    }
    return JSON.parse(JSON.stringify(datasource));
  };

  const onChangeDate = (event, selectedDate) => {
    setShowPicker(false);
    if (event.type === 'set' && selectedDate) {
      setDate(selectedDate);
      setDeadlineDate(formatDate(selectedDate));
    }
  };

  const handleSubmit = async () => {
    try {
      const cleanTime = category === 'School Work' ? deadlineTime.trim() : '';
      if (!isValidTime(cleanTime)) {
        Alert.alert('Invalid Time', 'Use 24-hour HH:MM format (e.g. 23:59).');
        return;
      }
      const mydata = await getLatest();
      const targetIndex = status === 'Completed' ? 1 : 0;
      mydata[targetIndex].data = mydata[targetIndex].data || [];
      mydata[targetIndex].data.push({ key: task, category, deadlineDate, deadlineTime: cleanTime, status, progress });
      await AsyncStorage.setItem(KEY, JSON.stringify(mydata));
      navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home');
    } catch (e) {
      Alert.alert('Save Error', 'Could not save task to storage.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor='#0f172a' />
      <Text style={styles.screenTitle}>Add New Task</Text>
      <View style={styles.formCard}>
        <Text style={styles.label}>Category:</Text>
        <View style={styles.pickerBox}>
          <Picker style={styles.pickerText} dropdownIconColor='#f8fafc' selectedValue={category} onValueChange={setCategory}>
            <Picker.Item label='School Work' value='School Work' />
            <Picker.Item label='Others' value='Others' />
          </Picker>
        </View>
        <Text style={styles.label}>Task:</Text>
        <TextInput style={styles.input} placeholder='Enter task name' placeholderTextColor='#94a3b8' value={task} onChangeText={setTask} />
        <Text style={styles.label}>Deadline Date (Optional):</Text>
        <View style={styles.dateRow}>
          <Text style={styles.dateText}>{deadlineDate || 'No deadline'}</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Button title='Pick Date' color='#3b82f6' onPress={() => setShowPicker(true)} />
            {deadlineDate && <Button title='Clear' color='#64748b' onPress={() => setDeadlineDate('')} />}
          </View>
        </View>
        {showPicker && <DateTimePicker value={date} mode='date' display='default' onChange={onChangeDate} />}
        {category === 'School Work' && (
          <>
            <Text style={styles.label}>Deadline Time (Optional, HH:MM):</Text>
            <TextInput style={styles.input} placeholder='e.g. 23:59' placeholderTextColor='#94a3b8' value={deadlineTime} onChangeText={setDeadlineTime} />
          </>
        )}
        <Text style={styles.label}>Work Status:</Text>
        <View style={styles.pickerBox}>
          <Picker style={styles.pickerText} dropdownIconColor='#f8fafc' selectedValue={status} onValueChange={setStatus}>
            <Picker.Item label='Not Complete' value='Not Complete' />
            <Picker.Item label='Completed' value='Completed' />
          </Picker>
        </View>
        <Text style={styles.label}>What is done so far (Resume notes):</Text>
        <TextInput style={styles.input} placeholder='Write where you left off...' placeholderTextColor='#94a3b8' value={progress} onChangeText={setProgress} />
        <View style={{ marginTop: 14 }}>
          <Button title='Submit' color='#3b82f6' onPress={handleSubmit} />
        </View>
      </View>
    </View>
  );
};

export default Add;