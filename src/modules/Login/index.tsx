import React, { useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { getApiErrorStatus, loginUser } from '../../services/Api';
import { useAuth } from '../../services/Context/AuthContext';
import { saveToken } from '../../handler/Token';
import styles from './style';

export default function Login() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [requestError, setRequestError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async () => {
    const nextUsernameError = username.trim() === '' ? 'Username is required' : '';
    const nextPasswordError = password === '' ? 'Password is required' : '';
    setUsernameError(nextUsernameError);
    setPasswordError(nextPasswordError);
    setRequestError('');

    if (nextUsernameError || nextPasswordError) return;

    setIsSubmitting(true);
    try {
      const response = await loginUser(username.trim(), password);
      await saveToken(response.accessToken);
      signIn(response.accessToken);
    } catch (error) {
      setRequestError(
        getApiErrorStatus(error) === 400
          ? 'Wrong username or password'
          : 'Unable to log in. Check your internet connection and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Log in to continue to CoffeeNotes.</Text>

      <TextInput
        autoCapitalize="none"
        autoCorrect={false}
        editable={!isSubmitting}
        onChangeText={value => {
          setUsername(value);
          setUsernameError('');
          setRequestError('');
        }}
        placeholder="Username"
        placeholderTextColor={styles.subtitle.color}
        style={[styles.input, usernameError && styles.inputError]}
        value={username}
      />
      {usernameError !== '' && <Text style={styles.error}>{usernameError}</Text>}

      <TextInput
        autoCapitalize="none"
        editable={!isSubmitting}
        onChangeText={value => {
          setPassword(value);
          setPasswordError('');
          setRequestError('');
        }}
        placeholder="Password"
        placeholderTextColor={styles.subtitle.color}
        secureTextEntry
        style={[styles.input, passwordError && styles.inputError]}
        value={password}
      />
      {passwordError !== '' && <Text style={styles.error}>{passwordError}</Text>}

      {requestError !== '' && <Text style={[styles.error, styles.requestError]}>{requestError}</Text>}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting }}
        disabled={isSubmitting}
        onPress={handleLogin}
        style={({ pressed }) => [styles.button, isSubmitting && styles.disabled, pressed && styles.disabled]}
      >
        {isSubmitting ? <ActivityIndicator color={styles.buttonText.color} /> : <Text style={styles.buttonText}>Log in</Text>}
      </Pressable>
    </View>
  );
}
