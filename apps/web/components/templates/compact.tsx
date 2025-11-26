import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { TemplateDocumentProps } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 9,
    fontFamily: 'Helvetica'
  },
  header: {
    borderBottom: '1 solid #E5E7EB',
    marginBottom: 10,
    paddingBottom: 8
  },
  name: {
    fontSize: 16,
    fontWeight: 700
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  column: {
    width: '48%'
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 700,
    marginBottom: 4,
    color: '#111827'
  },
  bullet: {
    marginLeft: 8,
    marginBottom: 2
  }
});

export const CompactTemplate = ({ resume }: TemplateDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{resume.basics.name}</Text>
        <Text>{resume.basics.title}</Text>
        <Text>
          {resume.basics.email} • {resume.basics.phone}
        </Text>
      </View>
      <View style={styles.row}>
        <View style={styles.column}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text>{resume.summary}</Text>
          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Skills</Text>
          <Text>{resume.skills.join(' · ')}</Text>
          <Text style={[styles.sectionTitle, { marginTop: 10 }]}>Education</Text>
          {resume.education.map((edu, index) => (
            <View key={`edu-${index}`} style={{ marginBottom: 4 }}>
              <Text>{edu.school}</Text>
              <Text>
                {edu.degree} ({edu.start || '—'} – {edu.end || '—'})
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.column}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {resume.experience.map((exp, index) => (
            <View key={`exp-${index}`} style={{ marginBottom: 8 }}>
              <Text>
                {exp.role} • {exp.company}
              </Text>
              <Text>
                {exp.start || '—'} – {exp.end || 'Present'}
              </Text>
              {exp.bullets.map((bullet, bulletIndex) => (
                <Text key={`${index}-bullet-${bulletIndex}`} style={styles.bullet}>
                  • {bullet}
                </Text>
              ))}
            </View>
          ))}
        </View>
      </View>
    </Page>
  </Document>
);
