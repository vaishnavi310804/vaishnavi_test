import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { changePassword } from '../../api/user.api';
import Input from '../../components/Input';
import Button from '../../components/Button';

const ChangePasswordScreen = ({ navigation }) => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await changePassword({ oldPassword, newPassword });
      Alert.alert('Success', 'Password changed successfully');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Input
        label="Current Password"
        value={oldPassword}
        onChangeText={setOldPassword}
        placeholder="Enter current password"
        secureTextEntry
      />
      <Input
        label="New Password"
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder="Enter new password"
        secureTextEntry
      />
      <Input
        label="Confirm New Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Confirm new password"
        secureTextEntry
      />
      <Button title="Update Password" onPress={handleChangePassword} loading={loading} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
});

export default ChangePasswordScreen;
