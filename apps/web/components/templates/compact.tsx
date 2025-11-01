import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { TemplateDocumentProps } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 9,
    fontFamily: 'Helvetica'
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 8,
    marginBottom: 8
  },
  name: {
    fontSize: 16,
    fontWeight: 700
  },
  headline: {
    fontSize: 10,
    color: '#6B7280'
  },
  contact: {
    fontSize: 9,
    color: '#4B5563',
    textAlign: 'right'
  },
  section: {
    marginBottom: 10
  },
  sectionTitle: {
    fontWeight: 700,
    marginBottom: 4,
    letterSpacing: 0.5
  },
  experienceItem: {
    marginBottom: 6
  },
  roleLine: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontWeight: 600
  },
  bullet: {
    marginLeft: 8,
    marginBottom: 1
  },
  skills: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  skill: {
    marginRight: 6
  }
});

export const CompactTemplate = ({ resume }: TemplateDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <View>
          <Text style={styles.name}>{resume.basics.name}</Text>
          <Text style={styles.headline}>{resume.basics.headline}</Text>
        </View>
        <View>
          <Text style={styles.contact}>{resume.basics.email}</Text>
          <Text style={styles.contact}>{resume.basics.phone}</Text>
          <Text style={styles.contact}>{resume.basics.location}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Summary</Text>
        <Text>{resume.basics.summary}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience</Text>
        {resume.experience.map((exp) => (
          <View key={exp.id} style={styles.experienceItem}>
            <View style={styles.roleLine}>
              <Text>
                {exp.role} — {exp.company}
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
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.skills}>
            {resume.skills.map((skill) => (
              <Text key={skill} style={styles.skill}>
                {skill}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
    </Page>
  </Document>
);
