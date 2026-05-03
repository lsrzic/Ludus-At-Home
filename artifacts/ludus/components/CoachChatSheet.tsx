import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Typography } from '@/constants/typography';
import { CARD_RADIUS, H_PAD, Radius } from '@/constants/spacing';
import { useCoachChat } from '@workspace/api-client-react';
import type { ChatMessage } from '@workspace/api-client-react';

type Props = {
  visible: boolean;
  onClose: () => void;
  seedMessage?: string | null;
};

export default function CoachChatSheet({ visible, onClose, seedMessage }: Props) {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const chat = useCoachChat();
  const sending = chat.isPending;

  // Each open is a fresh conversation. Reset on close so the user always
  // starts from the current brief/debrief context rather than a stale thread.
  useEffect(() => {
    if (!visible) {
      setMessages([]);
      setInput('');
      setErrorText(null);
      return;
    }
    if (seedMessage) {
      setMessages([{ role: 'assistant', content: seedMessage }]);
    }
  }, [visible, seedMessage]);

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  }, [visible, fadeAnim]);

  useEffect(() => {
    if (!visible) return;
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  }, [messages, visible]);

  const send = useCallback(async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    setErrorText(null);
    const next: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(next);
    setInput('');
    try {
      const reply = await chat.mutateAsync({
        data: { message: trimmed, history: messages },
      });
      setMessages([...next, { role: 'assistant', content: reply.reply }]);
    } catch {
      setErrorText('Coach L is catching his breath. Try again in a moment.');
    }
  }, [input, sending, messages, chat]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        pointerEvents="box-none"
      >
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <BlurView intensity={32} tint="dark" style={StyleSheet.absoluteFillObject} />
          <View style={styles.sheetFill} />

          {/* Handle + header */}
          <View style={styles.handleRow}>
            <View style={styles.handle} />
          </View>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.eyebrow}>COACH L</Text>
              <Text style={styles.title}>Ask your coach</Text>
            </View>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.5 }]}
              accessibilityRole="button"
              accessibilityLabel="Close coach chat"
            >
              <Feather name="x" size={20} color={Colors.white} />
            </Pressable>
          </View>

          {/* Messages */}
          <ScrollView
            ref={scrollRef}
            style={styles.messages}
            contentContainerStyle={styles.messagesContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {messages.length === 0 && (
              <View style={styles.emptyHint}>
                <Text style={styles.emptyHintText}>
                  Ask about today's session, fueling, recovery — anything.
                </Text>
              </View>
            )}
            {messages.map((m, i) => (
              <View
                key={i}
                style={[
                  styles.bubble,
                  m.role === 'user' ? styles.bubbleUser : styles.bubbleCoach,
                ]}
              >
                {m.role === 'assistant' && (
                  <Text style={styles.bubbleSpeaker}>COACH L</Text>
                )}
                <Text
                  style={[
                    styles.bubbleText,
                    m.role === 'user' ? styles.bubbleTextUser : styles.bubbleTextCoach,
                  ]}
                >
                  {m.content}
                </Text>
              </View>
            ))}
            {sending && (
              <View style={[styles.bubble, styles.bubbleCoach]}>
                <Text style={styles.bubbleSpeaker}>COACH L</Text>
                <ActivityIndicator color={Colors.gold} size="small" />
              </View>
            )}
            {errorText && <Text style={styles.errorText}>{errorText}</Text>}
          </ScrollView>

          {/* Composer */}
          <View style={styles.composer}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Message Coach L"
              placeholderTextColor={Colors.muted}
              style={styles.input}
              multiline
              editable={!sending}
              onSubmitEditing={send}
              returnKeyType="send"
              blurOnSubmit
            />
            <Pressable
              onPress={send}
              disabled={!input.trim() || sending}
              style={({ pressed }) => [
                styles.sendBtn,
                (!input.trim() || sending) && { opacity: 0.4 },
                pressed && { opacity: 0.7 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Send message"
            >
              <Feather name="arrow-up" size={18} color={Colors.arenaBlack} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    maxHeight: '88%',
    minHeight: '60%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    paddingHorizontal: H_PAD,
    paddingTop: 10,
  },
  sheetFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(14,14,14,0.85)',
  },
  handleRow: { alignItems: 'center', paddingVertical: 6 },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.glass.whiteMid,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 6,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  headerLeft: { gap: 4 },
  eyebrow: {
    ...Typography.label,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  title: {
    ...Typography.heading,
    color: Colors.white,
    fontSize: 22,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass.whiteFill,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
  },

  messages: { flex: 1, marginTop: 12 },
  messagesContent: { gap: 10, paddingBottom: 12 },
  emptyHint: {
    paddingVertical: 24,
    paddingHorizontal: 8,
  },
  emptyHintText: {
    ...Typography.bodyDetail,
    color: Colors.muted,
    textAlign: 'center',
  },

  bubble: {
    maxWidth: '88%',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: CARD_RADIUS,
    gap: 4,
  },
  bubbleCoach: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.glass.whiteFill,
    borderWidth: 1,
    borderColor: Colors.gold_border,
  },
  bubbleUser: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.white,
  },
  bubbleSpeaker: {
    ...Typography.label,
    color: Colors.gold,
    textTransform: 'uppercase',
  },
  bubbleText: {
    ...Typography.bodyDetail,
    lineHeight: 20,
  },
  bubbleTextCoach: { color: Colors.glass.whiteSkeleton },
  bubbleTextUser: { color: Colors.arenaBlack },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.danger,
    paddingHorizontal: 6,
  },

  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.md,
    backgroundColor: Colors.glass.whiteFill,
    borderWidth: 1,
    borderColor: Colors.glass.whiteBorder,
    color: Colors.white,
    ...Typography.bodyDetail,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
