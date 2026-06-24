import { Platform } from 'react-native';

const PORT = 3000;

export const API_BASE =
  Platform.OS === 'android'
    ? `http://10.0.2.2:${PORT}`
    : `http://localhost:${PORT}`;