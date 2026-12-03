import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Home from './Home';
import Add from './Add';
import Edit from './Edit';
import Completed from './Completed';

const Stack = createNativeStackNavigator();

const Navigation = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name='Home' component={Home} />
        <Stack.Screen name='Add' component={Add} />
        <Stack.Screen name='Edit' component={Edit} />
        <Stack.Screen name='Completed' component={Completed} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Navigation;