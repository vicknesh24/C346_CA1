import React, { useState, useEffect } from 'react';
import { StatusBar, Button, SectionList, StyleSheet, Text, TouchableOpacity, View, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { datasource } from './Data.js';

const KEY = 'taskdata';

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 48, paddingHorizontal: 16, paddingBottom: 16, backgroundColor: '#0f172a' },
  titleBanner: { fontSize: 22, fontWeight: 'bold', color: '#f8fafc', marginBottom: 12, letterSpacing: 0.3 },
  topButtonRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  headerText: { fontSize: 16, textAlign: 'center', paddingVertical: 10, paddingHorizontal: 12, marginTop: 14, marginBottom: 4, fontWeight: 'bold', color: '#0f172a', borderRadius: 10, borderWidth: 1, borderColor: '#475569' },
  cardNormal: { borderWidth: 1, borderColor: '#334155', borderRadius: 12, padding: 14, marginTop: 8, backgroundColor: '#1e293b' },
  cardUrgent: { borderWidth: 1.5, borderColor: '#ef4444', borderRadius: 12, padding: 14, marginTop: 8, backgroundColor: '#2a1215' },
  urgentBadge: { alignSelf: 'flex-start', color: '#fca5a5', backgroundColor: '#450a0a', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, fontWeight: 'bold', fontSize: 11, letterSpacing: 0.5, marginBottom: 6 },
  taskTitle: { fontSize: 17, fontWeight: 'bold', color: '#f8fafc', marginBottom: 6 },
  detailText: { fontSize: 13, color: '#cbd5e1', marginBottom: 3 },
  progressText: { fontSize: 13, fontStyle: 'italic', color: '#e2e8f0', backgroundColor: '#0f172a', padding: 8, borderRadius: 8, marginTop: 6 },
});

const isImmediateAction = (deadlineDate) => {
  if (!deadlineDate) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${deadlineDate}T00:00:00`);
  if (isNaN(due.getTime())) return false;
  due.setHours(0, 0, 0, 0);
  return (due.getTime() - today.getTime()) / 86400000 <= 2;
};

const Home = ({ navigation }) => {
  const [mydata, setMydata] = useState([]);

  const getData = async () => {
    try {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          setMydata(parsed);
          return;
        }
      }
      const fresh = JSON.parse(JSON.stringify(datasource));
      await AsyncStorage.setItem(KEY, JSON.stringify(fresh));
      setMydata(fresh);
    } catch (e) {
      Alert.alert('Storage Error', 'Could not load saved tasks.');
      setMydata(datasource);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', getData);
    getData();
    return unsub;
  }, [navigation]);

  const sortUrgent = (list) => [
    ...list.filter((x) => isImmediateAction(x.deadlineDate)),
    ...list.filter((x) => !isImmediateAction(x.deadlineDate)),
  ];

  const getActiveSections = () => {
    const school = [];
    const others = [];
    (mydata?.[0]?.data || []).forEach((item, idx) => {
      (item.category === 'Others' ? others : school).push({ ...item, originalIndex: idx });
    });
    return [
      { title: 'School Work', bgcolor: 'lightblue', data: sortUrgent(school) },
      { title: 'Others', bgcolor: 'khaki', data: sortUrgent(others) },
    ];
  };

  const showOverallStatus = () => {
    if (!Array.isArray(mydata) || mydata.length < 2) return;
    const activeCount = mydata[0]?.data?.length || 0;
    const completedCount = mydata[1]?.data?.length || 0;
    const total = activeCount + completedCount;
    const pct = total > 0 ? ((completedCount / total) * 100).toFixed(1) : '0.0';
    Alert.alert('Overall Status', `Active Tasks: ${activeCount}\nCompleted: ${completedCount}\nCompletion: ${pct}%`);
  };

  const renderItem = ({ item, section }) => {
    const urgent = isImmediateAction(item.deadlineDate);
    return (
      <TouchableOpacity
        style={urgent ? styles.cardUrgent : styles.cardNormal}
        onPress={() =>
          navigation.navigate('Edit', {
            index: item.originalIndex,
            category: section.title,
            itemData: JSON.stringify(item),
            datastring: JSON.stringify(mydata),
          })
        }
      >
        {urgent && <Text style={styles.urgentBadge}>IMMEDIATE ACTION</Text>}
        <Text style={styles.taskTitle}>{item.key}</Text>
        <Text style={styles.detailText}>
          Deadline: {item.deadlineDate || item.deadline || 'None'}
          {item.category === 'School Work' && item.deadlineTime ? ` at ${item.deadlineTime}` : ''}
        </Text>
        <Text style={styles.detailText}>Status: {item.status || section.title}</Text>
        {item.progress && <Text style={styles.progressText}>Done so far: {item.progress}</Text>}
      </TouchableOpacity>
    );
  };

  const datastr = JSON.stringify(mydata);

  return (
    <View style={styles.container}>
      <StatusBar barStyle='light-content' backgroundColor='#0f172a' />
      <Text style={styles.titleBanner}>Task Manager</Text>
      <View style={styles.topButtonRow}>
        <View style={{ flex: 1 }}>
          <Button title='Add Task' color='#3b82f6' onPress={() => navigation.navigate('Add', { datastring: datastr })} />
        </View>
        <View style={{ flex: 1 }}>
          <Button title='Completed' color='#14b8a6' onPress={() => navigation.navigate('Completed', { datastring: datastr })} />
        </View>
      </View>
      <View style={{ marginBottom: 8 }}>
        <Button title='Overall Status' color='#475569' onPress={showOverallStatus} />
      </View>
      <SectionList
        sections={getActiveSections()}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title, bgcolor } }) => (
          <Text style={[styles.headerText, { backgroundColor: bgcolor }]}>{title}</Text>
        )}
      />
    </View>
  );
};

export default Home;