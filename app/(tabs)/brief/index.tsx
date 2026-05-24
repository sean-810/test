import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, X, Zap, Users, Clock, RefreshCw } from 'lucide-react-native';
import { generateText } from '@rork-ai/toolkit-sdk';

interface PatientProfile {
  id: string;
  conditions: string[];
  ageGroup: string;
}

interface Brief {
  id: string;
  content: string;
  timestamp: Date;
  relevantPatients: number;
}

const ageGroups = ['Pediatric (0-17)', 'Adult (18-64)', 'Geriatric (65+)'];

const commonConditions = [
  'Diabetes',
  'Hypertension',
  'Heart Disease',
  'COPD',
  'Asthma',
  'Cancer',
  'Arthritis',
  'Depression',
  'Anxiety',
  'Chronic Pain',
  'Obesity',
  'Kidney Disease',
];

export default function BriefScreen() {
  const [patientProfiles, setPatientProfiles] = useState<PatientProfile[]>([]);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [newConditions, setNewConditions] = useState<string[]>([]);
  const [newAgeGroup, setNewAgeGroup] = useState('');
  const [customCondition, setCustomCondition] = useState('');

  const addProfile = () => {
    if (newConditions.length === 0 || !newAgeGroup) return;
    
    const profile: PatientProfile = {
      id: Date.now().toString(),
      conditions: newConditions,
      ageGroup: newAgeGroup,
    };
    
    setPatientProfiles([...patientProfiles, profile]);
    setNewConditions([]);
    setNewAgeGroup('');
    setShowAddProfile(false);
  };

  const removeProfile = (id: string) => {
    setPatientProfiles(patientProfiles.filter(p => p.id !== id));
  };

  const toggleCondition = (condition: string) => {
    if (newConditions.includes(condition)) {
      setNewConditions(newConditions.filter(c => c !== condition));
    } else {
      setNewConditions([...newConditions, condition]);
    }
  };

  const addCustomCondition = () => {
    if (customCondition.trim() && !newConditions.includes(customCondition.trim())) {
      setNewConditions([...newConditions, customCondition.trim()]);
      setCustomCondition('');
    }
  };

  const generateBrief = useCallback(async () => {
    if (patientProfiles.length === 0) return;

    setIsGenerating(true);
    try {
      const allConditions = [...new Set(patientProfiles.flatMap(p => p.conditions))];
      const allAgeGroups = [...new Set(patientProfiles.map(p => p.ageGroup))];

      const prompt = `You are a medical research AI assistant. Generate a 30-second "Daily Brief" summarizing the most relevant recent medical breakthroughs and research that would affect patients with these conditions: ${allConditions.join(', ')}. 

Patient demographics include: ${allAgeGroups.join(', ')}.

Focus on:
1. New treatments or drug approvals
2. Updated clinical guidelines
3. Significant research findings
4. Important safety alerts

Keep it concise, actionable, and clinically relevant. Use bullet points. Start with the most impactful news first. Include a brief disclaimer that this is for educational purposes.`;

      const response = await generateText({
        messages: [
          { role: 'user', content: prompt }
        ]
      });

      setBrief({
        id: Date.now().toString(),
        content: response,
        timestamp: new Date(),
        relevantPatients: patientProfiles.length,
      });
    } catch (error) {
      console.log('Error generating brief:', error);
      setBrief({
        id: Date.now().toString(),
        content: 'Unable to generate brief. Please try again.',
        timestamp: new Date(),
        relevantPatients: 0,
      });
    } finally {
      setIsGenerating(false);
    }
  }, [patientProfiles]);

  const renderProfile = ({ item }: { item: PatientProfile }) => (
    <View style={styles.profileCard}>
      <View style={styles.profileHeader}>
        <Text style={styles.profileAge}>{item.ageGroup}</Text>
        <TouchableOpacity onPress={() => removeProfile(item.id)}>
          <X size={18} color="#FF3B30" />
        </TouchableOpacity>
      </View>
      <View style={styles.conditionTags}>
        {item.conditions.map((condition, i) => (
          <View key={i} style={styles.conditionTag}>
            <Text style={styles.conditionTagText}>{condition}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daily Brief</Text>
        <Text style={styles.headerSubtitle}>AI-powered research updates for your patients</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              <Users size={16} color="#1C1C1E" /> Patient Profiles
            </Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddProfile(true)}
            >
              <Plus size={16} color="#007AFF" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {patientProfiles.length === 0 ? (
            <View style={styles.emptyProfiles}>
              <Text style={styles.emptyText}>No patient profiles added</Text>
              <Text style={styles.emptySubtext}>
                Add patient conditions to get personalized research briefs
              </Text>
            </View>
          ) : (
            <FlatList
              data={patientProfiles}
              renderItem={renderProfile}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.profilesList}
            />
          )}
        </View>

        {showAddProfile && (
          <View style={styles.addProfileForm}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>Add Patient Profile</Text>
              <TouchableOpacity onPress={() => setShowAddProfile(false)}>
                <X size={20} color="#8E8E93" />
              </TouchableOpacity>
            </View>

            <Text style={styles.formLabel}>Age Group</Text>
            <View style={styles.ageGroupOptions}>
              {ageGroups.map((age) => (
                <TouchableOpacity
                  key={age}
                  style={[
                    styles.ageGroupChip,
                    newAgeGroup === age && styles.ageGroupChipActive,
                  ]}
                  onPress={() => setNewAgeGroup(age)}
                >
                  <Text
                    style={[
                      styles.ageGroupText,
                      newAgeGroup === age && styles.ageGroupTextActive,
                    ]}
                  >
                    {age}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.formLabel}>Conditions</Text>
            <View style={styles.conditionsGrid}>
              {commonConditions.map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[
                    styles.conditionChip,
                    newConditions.includes(condition) && styles.conditionChipActive,
                  ]}
                  onPress={() => toggleCondition(condition)}
                >
                  <Text
                    style={[
                      styles.conditionChipText,
                      newConditions.includes(condition) && styles.conditionChipTextActive,
                    ]}
                  >
                    {condition}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.customConditionRow}>
              <TextInput
                style={styles.customConditionInput}
                value={customCondition}
                onChangeText={setCustomCondition}
                placeholder="Add custom condition..."
                placeholderTextColor="#8E8E93"
                onSubmitEditing={addCustomCondition}
              />
              <TouchableOpacity
                style={styles.customAddButton}
                onPress={addCustomCondition}
              >
                <Plus size={20} color="#007AFF" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.saveProfileButton,
                (newConditions.length === 0 || !newAgeGroup) && styles.saveProfileButtonDisabled,
              ]}
              onPress={addProfile}
              disabled={newConditions.length === 0 || !newAgeGroup}
            >
              <Text style={styles.saveProfileButtonText}>Add Profile</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.generateButton,
            (patientProfiles.length === 0 || isGenerating) && styles.generateButtonDisabled,
          ]}
          onPress={generateBrief}
          disabled={patientProfiles.length === 0 || isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Zap size={20} color="#FFFFFF" />
              <Text style={styles.generateButtonText}>Generate Daily Brief</Text>
            </>
          )}
        </TouchableOpacity>

        {brief && (
          <View style={styles.briefCard}>
            <View style={styles.briefHeader}>
              <View style={styles.briefMeta}>
                <Clock size={14} color="#8E8E93" />
                <Text style={styles.briefTime}>
                  {brief.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Text style={styles.briefPatients}>
                  • {brief.relevantPatients} patient profile{brief.relevantPatients !== 1 ? 's' : ''}
                </Text>
              </View>
              <TouchableOpacity onPress={generateBrief} disabled={isGenerating}>
                <RefreshCw size={18} color="#007AFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.briefContent}>{brief.content}</Text>
          </View>
        )}

        <View style={styles.disclaimerBanner}>
          <Text style={styles.disclaimerTextBottom}>
            This brief is for educational purposes only. Always verify information through official sources and consult with colleagues before making clinical decisions.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#8E8E93',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyProfiles: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  profilesList: {
    gap: 12,
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    width: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileAge: {
    fontSize: 13,
    fontWeight: '600',
    color: '#007AFF',
  },
  conditionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  conditionTag: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  conditionTagText: {
    fontSize: 11,
    color: '#3C3C43',
  },
  addProfileForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
    marginBottom: 8,
    marginTop: 12,
  },
  ageGroupOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ageGroupChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
  },
  ageGroupChipActive: {
    backgroundColor: '#007AFF',
  },
  ageGroupText: {
    fontSize: 13,
    color: '#3C3C43',
  },
  ageGroupTextActive: {
    color: '#FFFFFF',
  },
  conditionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  conditionChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
  },
  conditionChipActive: {
    backgroundColor: '#E8F4FD',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  conditionChipText: {
    fontSize: 13,
    color: '#3C3C43',
  },
  conditionChipTextActive: {
    color: '#007AFF',
  },
  customConditionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  customConditionInput: {
    flex: 1,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1C1C1E',
  },
  customAddButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#E8F4FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveProfileButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  saveProfileButtonDisabled: {
    backgroundColor: '#E5E5EA',
  },
  saveProfileButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  generateButton: {
    flexDirection: 'row',
    backgroundColor: '#34C759',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  generateButtonDisabled: {
    backgroundColor: '#E5E5EA',
  },
  generateButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  briefCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  briefHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  briefMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  briefTime: {
    fontSize: 13,
    color: '#8E8E93',
  },
  briefPatients: {
    fontSize: 13,
    color: '#8E8E93',
  },
  briefContent: {
    fontSize: 15,
    lineHeight: 24,
    color: '#1C1C1E',
  },
  disclaimerBanner: {
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 12,
    marginBottom: 32,
  },
  disclaimerTextBottom: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 18,
  },
});
