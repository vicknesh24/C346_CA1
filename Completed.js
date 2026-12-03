import React, { useState, useEffect } from 'react';
import { View, Text, SectionList, Button, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { datasource } from './Data.js';

const KEY = 'taskdata';

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 45, paddingHorizontal: 12, paddingBottom: 12, backgroundColor: '#0f172a' },
  headerText: { fontSize: 18, textAlign: 'center', padding: 8, marginTop: 10, fontWeight: 'bold', backgroundColor: 'lightgreen', borderWidth: 1 },
  card: { borderWidth: 1, padding: 10, marginTop: 6, backgroundColor: 'honeydew' },
  taskTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  detailText: { fontSize: 13, marginBottom: 2 },
  emptyText: { textAlign: 'center', marginTop: 20, fontSize: 15, color: '#f8fafc' },
});

const Completed = ({ navigation, route }) => {
  const [allData, setAllData] = useState([]);

  const loadCompleted = async () => {
    try {
      const saved = await AsyncStorage.getItem(KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          setAllData(parsed);
          return;
        }
      }
      if (route?.params?.datastring) {
        const p = JSON.parse(route.params.datastring);
        if (Array.isArray(p) && p.length >= 2) {
          setAllData(p);
          return;
        }
      }
      setAllData(datasource);
    } catch (e) {
      setAllData(datasource);
    }
  };

  useEffect(() => {
    const unsub = navigation.addListener('focus', loadCompleted);
    loadCompleted();
    return unsub;
  }, [navigation]);

  const completedData = allData?.[1]?.data || [];
  const completedSection = allData?.[1] ? [{ ...allData[1], data: completedData }] : [];

  const renderItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        navigation.navigate('Edit', {
          index,
          category: 'Completed',
          itemData: JSON.stringify(item),
          datastring: JSON.stringify(allData),
        })
      }
    >
      <Text style={styles.taskTitle}>{item.key}</Text>
      <Text style={styles.detailText}>Category: {item.category}</Text>
      <Text style={styles.detailText}>
        Deadline: {item.deadlineDate || item.deadline || 'None'}
        {item.category === 'School Work' && item.deadlineTime ? ` at ${item.deadlineTime}` : ''}
      </Text>
      {item.progress && <Text style={styles.detailText}>Notes: {item.progress}</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Button title='Back to Active Tasks' onPress={() => navigation.navigate('Home')} />
      <SectionList
        sections={completedSection}
        renderItem={renderItem}
        renderSectionHeader={({ section: { title } }) => <Text style={styles.headerText}>{title}</Text>}
      />
      {completedSection.length > 0 && completedData.length === 0 && (
        <Text style={styles.emptyText}>No completed tasks yet.</Text>
      )}
    </View>
  );
};

export default Completed;