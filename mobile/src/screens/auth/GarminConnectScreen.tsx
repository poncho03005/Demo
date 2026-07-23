import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { connectGarminUnofficial } from '../../api/garmin.api';
import { colors, radius, spacing } from '../../theme';
import { ApiError } from '../../api/client';

/**
 * Shown right after registration/login when the user hasn't linked Garmin
 * yet. Uses the unofficial email/password login (backend's
 * POST /garmin/connect/unofficial) rather than the official Health API OAuth
 * flow, since that requires Garmin Developer Program approval first — see
 * backend/src/modules/garmin/garmin.unofficial.client.ts for the tradeoffs
 * (no official support, no MFA accounts, session tokens persisted so the
 * user only has to log in once and stays connected).
 */
export function GarminConnectScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  async function handleConnect() {
    setError(null);
    setConnecting(true);
    try {
      await connectGarminUnofficial(email.trim(), password);
      await queryClient.invalidateQueries({ queryKey: ['me'] });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo conectar con Garmin. Intenta de nuevo.');
    } finally {
      setConnecting(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>⌚️🐒</Text>
      <Text style={styles.title}>Conecta tu Garmin</Text>
      <Text style={styles.subtitle}>
        Inicia sesión con tu cuenta normal de Garmin Connect para sincronizar tus actividades de correr, nadar y
        bici y empezar a ganar XP y monedas.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email de Garmin Connect"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña de Garmin Connect"
        placeholderTextColor={colors.textMuted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleConnect} disabled={connecting || !email || !password}>
        {connecting ? <ActivityIndicator color={colors.text} /> : <Text style={styles.buttonText}>Conectar Garmin</Text>}
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Tu contraseña se usa solo para iniciar sesión una vez; no la guardamos. Si tienes verificación en dos pasos
        activada en Garmin, desactívala temporalmente para poder conectar.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', padding: spacing.lg },
  emoji: { fontSize: 48, textAlign: 'center', marginBottom: spacing.md },
  title: { color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' },
  subtitle: {
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  input: {
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonText: { color: colors.text, fontWeight: '700', fontSize: 16 },
  disclaimer: { color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: spacing.lg, lineHeight: 16 },
  error: { color: colors.danger, marginBottom: spacing.sm, textAlign: 'center' },
});
