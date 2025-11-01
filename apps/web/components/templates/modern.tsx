import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { TemplateDocumentProps } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 24,
    fontSize: 10,
    fontFamily: 'Helvetica'
  },
  header: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12
  },
  name: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 2
  },
  headline: {
    fontSize: 11,
    marginBottom: 6
  },
  contactRow: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  contactItem: {
    marginRight: 12
  },
  body: {
    display: 'flex',
    flexDirection: 'row',
    gap: 12
  },
  sidebar: {
    width: '35%',
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 10
  },
  main: {
    flex: 1,
    padding: 4
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    marginBottom: 6,
    textTransform: 'uppercase',
    color: '#0F172A'
  },
  tag: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 4,
    marginBottom: 4
  },
  summary: {
    lineHeight: 1.4
  },
  experienceItem: {
    marginBottom: 10
  },
  experienceRole: {
    fontWeight: 600,
    marginBottom: 2
  },
  experienceMeta: {
    color: '#475569',
    marginBottom: 4
  },
  bullet: {
    marginLeft: 10,
    marginBottom: 2
  }
});

export const ModernTemplate = ({ resume }: TemplateDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{resume.basics.name}</Text>
        <Text style={styles.headline}>{resume.basics.headline}</Text>
        <View style={styles.contactRow}>
          <Text style={styles.contactItem}>{resume.basics.email}</Text>
          <Text style={styles.contactItem}>{resume.basics.phone}</Text>
          <Text style={styles.contactItem}>{resume.basics.location}</Text>
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.sidebar}>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text style={styles.summary}>{resume.basics.summary}</Text>
          {resume.skills.length ? (
            <View>
              <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Strengths</Text>
              <View>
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
                  <Text style={{ fontWeight: 600 }}>{edu.school}</Text>
                  <Text>{edu.degree}</Text>
                  <Text>
                    {edu.startYear} – {edu.endYear}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
        <View style={styles.main}>
          <Text style={styles.sectionTitle}>Experience</Text>
          {resume.experience.map((exp) => (
            <View key={exp.id} style={styles.experienceItem}>
              <Text style={styles.experienceRole}>{exp.role}</Text>
              <Text style={styles.experienceMeta}>
                {exp.company} • {exp.startDate} – {exp.endDate}
              </Text>
              {exp.bullets.map((bullet, index) => (
                <Text key={index} style={styles.bullet}>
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
