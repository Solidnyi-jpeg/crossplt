import { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { db } from '../firebaseConfig';
import { collection, addDoc, serverTimestamp, query, onSnapshot, orderBy, deleteDoc, doc } from "firebase/firestore";

type Task = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
};

export default function UserStorage() {

  // AsyncStorage
  const [name, setName] = useState<string>('');
  const [storedName, setStoredName] = useState<string>('');

  // Firebase tasks
  const [title, setTitle] = useState<string>('');
  const [desc, setDesc] = useState<string>('');
  const [tasks, setTasks] = useState<Task[]>([]);

  // Завантаження імені
  useEffect(() => {
    const loadName = async () => {
      try {
        const value = await AsyncStorage.getItem('userName');
        if (value !== null) {
          setStoredName(value);
        }
      } catch (error) {
        console.log('Помилка завантаження:', error);
      }
    };

    loadName();
  }, []);

  // Слухаємо Firestore (реальний час)
  useEffect(() => {

    const q = query(
      collection(db, "tasks"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {

      const taskList: Task[] = snapshot.docs.map(docItem => ({
        id: docItem.id,
        ...(docItem.data() as Omit<Task, "id">)
      }));

      setTasks(taskList);

    });

    return () => unsubscribe();

  }, []);

  // Зберегти ім'я
  const saveName = async () => {
    try {
      await AsyncStorage.setItem('userName', name);
      setStoredName(name);
      setName('');
    } catch (error) {
      console.log('Помилка збереження:', error);
    }
  };

  // Очистити ім'я
  const clearName = async () => {
    try {
      await AsyncStorage.removeItem('userName');
      setStoredName('');
    } catch (error) {
      console.log('Помилка очищення:', error);
    }
  };

  // Додати задачу
  const saveTask = async () => {

    if (!title || !desc) return;

    try {

      await addDoc(collection(db, "tasks"), {
        title: title,
        description: desc,
        completed: false,
        createdAt: serverTimestamp()
      });

      setTitle('');
      setDesc('');

    } catch (error) {
      console.log("Помилка додавання:", error);
    }

  };

  // Видалити задачу
  const deleteTask = async (id: string) => {

    try {

      await deleteDoc(doc(db, "tasks", id));

    } catch (error) {

      console.log("Помилка видалення:", error);

    }

  };

  return (

    <View style={styles.container}>

      <Text style={styles.title}>
        Збережене імя: {storedName ? storedName : 'Немає даних'}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Введіть ім'я"
        value={name}
        onChangeText={setName}
      />

      <Button title="Зберегти ім'я" onPress={saveName} />

      <View style={{ marginTop: 10 }}>
        <Button title="Очистити ім'я" onPress={clearName} color="red" />
      </View>

      <Text style={styles.section}>Додати завдання</Text>

      <TextInput
        style={styles.input}
        placeholder="Назва завдання"
        value={title}
        onChangeText={setTitle}
      />

      <TextInput
        style={styles.input}
        placeholder="Опис"
        value={desc}
        onChangeText={setDesc}
      />

      <Button
        title="Зберегти у Firestore"
        onPress={saveTask}
      />

      <Text style={styles.section}>Список задач</Text>

      <FlatList
        style={{ width: '100%' }}
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (

          <View style={styles.item}>

            <Text style={styles.taskTitle}>
              {item.title}
            </Text>

            <Text>
              {item.description}
            </Text>

            <Button
              title="Видалити"
              color="red"
              onPress={() => deleteTask(item.id)}
            />

          </View>

        )}
      />

    </View>

  );

}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    marginTop: 40
  },

  title: {
    fontSize: 20,
    marginBottom: 20
  },

  section: {
    fontSize: 18,
    marginTop: 25,
    marginBottom: 10,
    fontWeight: 'bold'
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    width: '90%',
    marginBottom: 10,
    borderRadius: 5
  },

  item: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    width: '100%'
  },

  taskTitle: {
    fontWeight: 'bold',
    fontSize: 16
  }

});