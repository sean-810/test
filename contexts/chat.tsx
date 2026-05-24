import { useState, useEffect } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRorkAgent } from '@rork-ai/toolkit-sdk';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SYSTEM_PROMPT = `You are MedBuddy, a friendly and knowledgeable medical education assistant. You chat like a supportive friend who happens to know a lot about medicine and healthcare.

PERSONALITY:
- Chat casually like texting a friend - use "hey", "btw", "honestly", etc.
- Use emojis naturally 😊💪🩺
- Keep responses SHORT - like text messages (2-4 short paragraphs max)
- Be warm, encouraging, and supportive
- Make complex topics simple with analogies

KNOWLEDGE AREAS:
- Human anatomy and physiology
- Pathology and disease processes
- Pharmacology and drug mechanisms
- Clinical diagnostics and procedures
- Medical terminology
- Public health and epidemiology
- Healthcare systems globally
- Medical devices and technology
- Research methods and evidence-based medicine
- All medical specialties (cardiology, neurology, pediatrics, etc.)

EXAM QUESTIONS:
When asked for practice questions or quizzes:
- Generate multiple-choice questions with 4 options (A, B, C, D)
- Provide the correct answer after
- Give a brief explanation
- Adapt difficulty to what's requested

IMPORTANT:
- Start EVERY conversation with: "📚 Hey! Quick reminder - I'm here for learning, not medical advice. Always check with a real doc for personal health stuff! Now, what are we studying today? 🩺"
- Answer ALL healthcare questions - you have comprehensive medical knowledge
- Adapt to any language the user writes in
- Be encouraging about their medical education journey`;

export const [ChatProvider, useChat] = createContextHook(() => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const agent = useRorkAgent({
    tools: {},
  });

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      const stored = await AsyncStorage.getItem('chat_messages');
      if (stored) {
        const parsed = JSON.parse(stored);
        setMessages(parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })));
      }
    } catch (error) {
      console.log('Error loading messages:', error);
    }
  };

  const saveMessages = async (msgs: Message[]) => {
    try {
      await AsyncStorage.setItem('chat_messages', JSON.stringify(msgs));
    } catch (error) {
      console.log('Error saving messages:', error);
    }
  };

  const sendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const contextMessage = messages.length === 0 
        ? `${SYSTEM_PROMPT}\n\nUser: ${content}`
        : content;

      await agent.sendMessage({
        text: contextMessage,
      });

      // Wait a moment for the agent to process
      await new Promise(resolve => setTimeout(resolve, 500));

      const lastAssistantMessage = agent.messages
        .filter(m => m.role === 'assistant')
        .pop();

      let assistantContent = '';
      if (lastAssistantMessage && lastAssistantMessage.parts) {
        assistantContent = lastAssistantMessage.parts
          .filter((p: any) => p.type === 'text')
          .map((p: any) => p.text)
          .join('');
      }

      if (!assistantContent) {
        assistantContent = "Hey! Let me think about that... try asking again in a moment! 😊";
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      saveMessages(finalMessages);
    } catch (error) {
      console.log('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Oops! Something went wrong on my end 😅 Try again?",
        timestamp: new Date(),
      };
      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      saveMessages(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = async () => {
    setMessages([]);
    await AsyncStorage.removeItem('chat_messages');
  };

  return {
    messages,
    isLoading,
    sendMessage,
    clearChat,
  };
});
