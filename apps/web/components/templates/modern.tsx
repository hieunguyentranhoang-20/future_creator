import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { TemplateDocumentProps } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 24,
    fontFamily: 'Helvetica'
  },
  header: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    padding: 18,
    borderRadius: 12,
    marginBottom: 16
  },
  name: {
    fontSize: 20,
    fontWeight: 700
  },
  title: {
    fontSize: 11,
    marginTop: 4
  },
  contactRow: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8
  },
  contactItem: {
    marginRight: 12,
    fontSize: 9
  },
  body: {
    display: 'flex',
    flexDirection: 'row',
    gap: 12
  },
  sidebar: {
    width: '35%',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12
  },
  main: {
    flex: 1,
    padding: 4
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    marginBottom: 6,
    color: '#0F172A'
  },
  tag: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    marginRight: 4,
    marginBottom: 4,
    fontSize: 9
  },
  experienceItem: {
    marginBottom: 12
  },
  experienceMeta: {
    color: '#475569',
    fontSize: 10
  },
  bullet: {
    marginLeft: 10,
    fontSize: 10,
    marginBottom: 2
  }
});

export const ModernTemplate = ({ resume }: TemplateDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{resume.basics.name}</Text>
        <Text style={styles.title}>{resume.basics.title}</Text>
        <View style={styles.contactRow}>
          <Text style={styles.contactItem}>{resume.basics.email}</Text>
          <Text style={styles.contactItem}>{resume.basics.phone}</Text>
          <Text style={styles.contactItem}>{resume.basics.location}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.sidebar}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text>{resume.summary}</Text>
          {resume.skills.length ? (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.sectionTitle}>Strengths</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                {resume.skills.map((skill) => (
                  <Text key={skill} style={styles.tag}>
                    {skill}
                  </Text>
                ))}
              </View>
            </View>
          ) : null}
          {resume.education.length ? (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.sectionTitle}>Education</Text>
              {resume.education.map((edu, index) => (
                <View key={`${edu.school}-${index}`} style={{ marginBottom: 6 }}>
                  <Text>{edu.school}</Text>
                  <Text>{edu.degree}</Text>
                  <Text>
                    {edu.start || '—'} – {edu.end || '—'}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
        <View style={styles.main}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {resume.experience.map((exp, index) => (
            <View key={`${exp.company}-${index}`} style={styles.experienceItem}>
              <Text>{exp.role}</Text>
              <Text style={styles.experienceMeta}>
                {exp.company} • {exp.start || '—'} – {exp.end || 'Present'}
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
