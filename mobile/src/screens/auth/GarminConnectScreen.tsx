import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMe, type MeResponse } from '../../api/auth.api';
import { startGarminConnect } from '../../api/garmin.api';
import { useGarminDeepLink } from '../../hooks/useGarminDeepLink';
import { colors, radius, spacing } from '../../theme';

/**
 * Shown right after registration/login when the user hasn't linked Garmin
 * yet. "Connect Garmin" opens the OAuth authorize URL the backend generates
 * (backend/src/modules/garmin/garmin.routes.ts); the backend's OAuth
 * callback redirects to the `groovyapp://garmin-connected` deep link this
 * screen listens for via useGarminDeepLink.
 */
export function GarminConnectScreen() {
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Kept mounted so the "skip for now" dev shortcut below can patch its cache
  // entry; RootNavigator owns the query that actually gates navigation.
  useQuery({ queryKey: ['me'], queryFn: fetchMe });

  const handleConnected = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['me'] });
  }, [queryClient]);
  useGarminDeepLink(handleConnected);

  async function handleConnect() {
    setError(null);
    setConnecting(true);
    try {
      const { authorizeUrl } = await startGarminConnect();
      await Linking.openURL(authorizeUrl);
    } catch {
      setError('No se pudo iniciar la conexión con Garmin. Intenta de nuevo.');
    } finally {
      setConnecting(false);
    }
  }

  function handleSkipForNow() {
    // Lets development continue against simulated activities even without a
    // real/mocked Garmin OAuth round-trip completing.
    queryClient.setQueryData(['me'], (prev: MeResponse | undefined) =>
      prev ? { ...prev, garminConnected: true } : prev
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>⌚️🐒</Text>
      <Text style={styles.title}>Conecta tu Garmin</Text>
      <Text style={styles.subtitle}>
        Sincroniza tus actividades de correr, nadar y bici para ganar XP y monedas automáticamente.
      </Text>

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleConnect} disabled={connecting}>
        {connecting ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <Text style={styles.buttonText}>Conectar Garmin</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleSkipForNow}>
        <Text style={styles.link}>Continuar sin conectar (modo desarrollo)</Text>
      </TouchableOpacity>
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
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonText: { color: colors.text, fontWeight: '700', fontSize: 16 },
  link: { color: colors.textMuted, textAlign: 'center', marginTop: spacing.lg },
  error: { color: colors.danger, marginBottom: spacing.sm, textAlign: 'center' },
});
