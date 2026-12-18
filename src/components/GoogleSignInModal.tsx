import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PALETTE } from '../theme';
import { useSafePadding } from './ScreenContainer';

export const GoogleLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <Path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <Path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <Path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </Svg>
);

interface GoogleSignInModalProps {
  visible: boolean;
  defaultName: string;
  onClose: () => void;
  onConfirm: (email: string, name: string) => Promise<void>;
}

export const GoogleSignInModal: React.FC<GoogleSignInModalProps> = ({
  visible,
  defaultName,
  onClose,
  onConfirm,
}) => {
  const safe = useSafePadding();
  const [email, setEmail] = useState('');
  const [name, setName] = useState(defaultName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (chosenEmail: string, chosenName: string) => {
    setError(null);
    const cleanEmail = chosenEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid Google email address (e.g. you@gmail.com).');
      return;
    }
    setLoading(true);
    try {
      await onConfirm(cleanEmail, chosenName.trim() || cleanEmail.split('@')[0]);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <View style={[styles.sheet, { paddingBottom: safe.bottom + 18 }]}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <GoogleLogo size={24} />
              <View>
                <Text style={styles.title}>Continue with Google</Text>
                <Text style={styles.sub}>Sync ELO, Coins, Friends &amp; Cosmetics</Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>GOOGLE EMAIL</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="yourname@gmail.com"
            placeholderTextColor={PALETTE.dim}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>DISPLAY NAME</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Your player name"
            placeholderTextColor={PALETTE.dim}
            maxLength={24}
          />

          {error && <Text style={styles.errTxt}>{error}</Text>}

          <TouchableOpacity
            style={[styles.googlePrimary, loading && { opacity: 0.6 }]}
            disabled={loading}
            onPress={() => void submit(email, name)}
          >
            <GoogleLogo size={18} />
            <Text style={styles.googlePrimaryTxt}>
              {loading ? 'Connecting Google Account...' : 'Sign In with Google'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.hint}>
            Saves your rating, coins, inventory &amp; friends to the OrbClash cloud.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.52)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 20,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 19, fontWeight: '900', color: PALETTE.text },
  sub: { fontSize: 12, color: PALETTE.muted, marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: PALETTE.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: { fontSize: 15, fontWeight: '800', color: PALETTE.muted },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: PALETTE.dim,
    letterSpacing: 0.8,
    marginTop: 4,
  },
  input: {
    backgroundColor: PALETTE.bg,
    borderWidth: 1.5,
    borderColor: PALETTE.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: PALETTE.text,
  },
  errTxt: { color: PALETTE.red, fontSize: 12, fontWeight: '700' },
  googlePrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1C1B18',
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 8,
  },
  googlePrimaryTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  hint: { textAlign: 'center', fontSize: 12, color: PALETTE.dim, marginTop: 4 },
});
