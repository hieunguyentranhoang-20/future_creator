import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { TemplateDocumentProps } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 12
  },
  name: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 4
  },
  headline: {
    fontSize: 12,
    color: '#2563EB',
    marginBottom: 6
  },
  contact: {
    fontSize: 10,
    color: '#4B5563'
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    marginBottom: 6,
    marginTop: 16,
    textTransform: 'uppercase'
  },
  summary: {
    lineHeight: 1.4
  },
  experienceItem: {
    marginBottom: 12
  },
  experienceHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4
  },
  experienceRole: {
    fontWeight: 600
  },
  bullet: {
    marginLeft: 12,
    marginBottom: 2
  },
  skillsList: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  skillItem: {
    marginRight: 8,
    marginBottom: 4
  }
});

export const CleanTemplate = ({ resume }: TemplateDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{resume.basics.name}</Text>
        <Text style={styles.headline}>{resume.basics.headline}</Text>
        <Text style={styles.contact}>
          {resume.basics.email} • {resume.basics.phone} • {resume.basics.location}
        </Text>
      </View>

      <View>
        <Text style={styles.sectionTitle}>Profile</Text>
        <Text style={styles.summary}>{resume.basics.summary}</Text>
      </View>

      <View>
        <Text style={styles.sectionTitle}>Experience</Text>
        {resume.experience.map((exp) => (
          <View key={exp.id} style={styles.experienceItem}>
            <View style={styles.experienceHeader}>
              <Text style={styles.experienceRole}>
                {exp.role} • {exp.company}
              </Text>
              <Text>
                {exp.startDate} – {exp.endDate}
              </Text>
            </View>
            {exp.bullets.map((bullet, index) => (
              <Text key={index} style={styles.bullet}>
                • {bullet}
              </Text>
            ))}
          </View>
        ))}
      </View>

      {resume.skills.length ? (
        <View>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.skillsList}>
            {resume.skills.map((skill) => (
              <Text key={skill} style={styles.skillItem}>
                • {skill}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
    </Page>
  </Document>
);
