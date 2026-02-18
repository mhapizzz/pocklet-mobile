import * as SecureStore from "expo-secure-store";
import { uuidv7 } from "uuidv7";

const DEVICE_ID_KEY = "pocklet_device_id";

export const getDeviceId = async (): Promise<string> => {
  let deviceId = await SecureStore.getItemAsync(DEVICE_ID_KEY);

  if (!deviceId) {
    deviceId = uuidv7();
    await SecureStore.setItemAsync(DEVICE_ID_KEY, deviceId);
  }

  return deviceId;
};
