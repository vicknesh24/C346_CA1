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
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 14 },
});

const formatDate = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseInitialDate = (d) => {
  if (!d) return new Date();
  const parsed = new Date(`${d}T00:00:00`);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
};

const isValidTime = (v) => !v || /^([01]\d|2[0-3]):([0-5]\d)$/.test(v);

const findTargetIndex = (arr, itemIndex, targetKey) => {
  if (typeof itemIndex === 'number' && itemIndex >= 0 && itemIndex < arr.length && arr[itemIndex]?.key === targetKey) {
    return itemIndex;
  }
  return arr.findIndex((t) => t?.key === targetKey);
};

const Edit = ({ navigation, route }) => {
  const existingItem = route?.params?.itemData ? JSON.parse(route.params.itemData) : {};
  const [task, setTask] = useState(existingItem.key || '');
  const [category, setCategory] = useState(existingItem.category || 'School Work');
  const [date, setDate] = useState(parseInitialDate(existingItem.deadlineDate));
  const [showPicker, setShowPicker] = useState(false);
  const [deadlineDate, setDeadlineDate] = useState(existingItem.deadlineDate || '');
  const [deadlineTime, setDeadlineTime] = useState(existingItem.deadlineTime || '');
  const [status, setStatus] = useState(existingItem.status || (route?.params?.category === 'Completed' ? 'Completed' : 'Not Complete'));
  const [progress, setProgress] = useState(existingItem.progress || '');

  const goBack = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Home'));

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

  const handleSave = async () => {
    try {
      const cleanTime = category === 'School Work' ? deadlineTime.trim() : '';
      if (!isValidTime(cleanTime)) {
        Alert.alert('Invalid Time', 'Use 24-hour HH:MM format (e.g. 23:59).');
        return;
      }
      const mydata = await getLatest();
      const oldIndex = route?.params?.category === 'Completed' ? 1 : 0;
      const newIndex = status === 'Completed' ? 1 : 0;
      const updatedItem = { key: task, category, deadlineDate, deadlineTime: cleanTime, status, progress };

      mydata[oldIndex].data = mydata[oldIndex].data || [];
      mydata[newIndex].data = mydata[newIndex].data || [];

      const pos = findTargetIndex(mydata[oldIndex].data, route?.params?.index, existingItem.key);

      if (oldIndex === newIndex && pos !== -1) {
        mydata[oldIndex].data[pos] = updatedItem;
      } else {
        if (pos !== -1) mydata[oldIndex].data.splice(pos, 1);
        mydata[newIndex].data.push(updatedItem);
      }

      await AsyncStorage.setItem(KEY, JSON.stringify(mydata));
      goBack();
    } catch (e) {
      Alert.alert('Error', 'Could not update the task.');
    }
  };

  const handleDelete = () => {
    Alert.alert('Are you sure?', '', [
      {
        text: 'Yes',
        onPress: async () => {
          try {
            const mydata = await getLatest();
            const idxNum = route?.params?.category === 'Completed' ? 1 : 0;
            const shelf = mydata[idxNum]?.data || [];
            const pos = findTargetIndex(shelf, route?.params?.index, existingItem.key);
            if (pos !== -1) shelf.splice(pos, 1);
            await AsyncStorage.setItem(KEY, JSON.stringify(mydata));
            goBack();
          } catch (e) {
            Alert.alert('Error', 'Could not delete the task.');
          }
        },
      },
      { text: 'No' },
    ]);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor='#0f172a' />
      <Text style={styles.screenTitle}>Edit Task</Text>
      <View style={styles.formCard}>
        <Text style={styles.label}>Category:</Text>
        <View style={styles.pickerBox}>
          <Picker style={styles.pickerText} dropdownIconColor='#f8fafc' selectedValue={category} onValueChange={setCategory}>
            <Picker.Item label='School Work' value='School Work' />
            <Picker.Item label='Others' value='Others' />
          </Picker>
        </View>
        <Text style={styles.label}>Task:</Text>
        <TextInput value={task} placeholderTextColor='#94a3b8' style={styles.input} onChangeText={setTask} />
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
            <TextInput value={deadlineTime} placeholder='e.g. 23:59' placeholderTextColor='#94a3b8' style={styles.input} onChangeText={setDeadlineTime} />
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
        <TextInput value={progress} placeholder='Write where you left off...' placeholderTextColor='#94a3b8' style={styles.input} onChangeText={setProgress} />
        <View style={styles.buttonRow}>
          <View style={{ flex: 1 }}><Button title='Save' color='#3b82f6' onPress={handleSave} /></View>
          <View style={{ flex: 1 }}><Button title='Delete' color='#ef4444' onPress={handleDelete} /></View>
        </View>
      </View>
    </View>
  );
};

export default Edit;