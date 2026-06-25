import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const BASE_URL = 'https://api.winnersonplexus.com/api'; // Production server

function normalizeImages(obj: any): any {
  if (!obj) return obj;
  if (Array.isArray(obj)) {
    return obj.map(item => normalizeImages(item));
  }
  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        newObj[key] = normalizeImages(obj[key]);
      }
    }
    return newObj;
  }
  if (typeof obj === 'string') {
    if (obj.includes('/uploads/')) {
      const parts = obj.split('/uploads/');
      const filename = parts[parts.length - 1];
      const ROOT_URL = BASE_URL.replace('/api', '');
      return `${ROOT_URL}/uploads/${filename}`;
    }
  }
  return obj;
}

export const api = {
  async post(endpoint: string, body: any) {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return normalizeImages(data);
  },

  async get(endpoint: string) {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
      },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return normalizeImages(data);
  },

  async patch(endpoint: string, body: any) {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return normalizeImages(data);
  },

  async put(endpoint: string, body: any) {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return normalizeImages(data);
  },

  async delete(endpoint: string) {
    const token = await AsyncStorage.getItem('userToken');
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'DELETE',
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
      },
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Something went wrong');
    return normalizeImages(data);
  },

  async uploadImage(uri: string) {
    const token = await AsyncStorage.getItem('userToken');
    const formData = new FormData();
    
    // In React Native, we need to format the file object correctly
    const filename = uri.split('/').pop();
    const match = /\.(\w+)$/.exec(filename || '');
    const type = match ? `image/${match[1]}` : `image`;

    formData.append('image', {
      uri: Platform.OS === 'ios' ? uri.replace('file://', '') : uri,
      name: filename,
      type,
    } as any);

    const response = await fetch(`${BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': token ? `Bearer ${token}` : '',
        'Accept': 'application/json',
      },
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Upload failed');
    return normalizeImages(data);
  }
};
