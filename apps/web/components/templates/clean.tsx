import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { TemplateDocumentProps } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 16
  },
  name: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 4
  },
  title: {
    fontSize: 12,
    color: '#2563EB',
    marginBottom: 6
  },
  contact: {
    fontSize: 10,
    color: '#475569'
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 600,
    marginTop: 16,
    marginBottom: 6,
    textTransform: 'uppercase'
  },
  experienceItem: {
    marginBottom: 12
  },
  experienceHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  bullet: {
    marginLeft: 12,
    marginBottom: 2
  },
  skills: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  skill: {
    marginRight: 8,
    marginBottom: 4
  }
});

export const CleanTemplate = ({ resume }: TemplateDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{resume.basics.name}</Text>
        <Text style={styles.title}>{resume.basics.title}</Text>
        <Text style={styles.contact}>
          {resume.basics.email} • {resume.basics.phone} • {resume.basics.location}
        </Text>
      </View>
      <View>
        <Text style={styles.sectionTitle}>Profile</Text>
        <Text>{resume.summary}</Text>
      </View>
      <View>
        <Text style={styles.sectionTitle}>Experience</Text>
        {resume.experience.map((exp, index) => (
          <View key={`${exp.company}-${index}`} style={styles.experienceItem}>
            <View style={styles.experienceHeader}>
              <Text>
                {exp.role} • {exp.company}
              </Text>
              <Text>
                {exp.start || '—'} – {exp.end || 'Present'}
              </Text>
            </View>
            {exp.bullets.map((bullet, bulletIndex) => (
              <Text key={`${index}-bullet-${bulletIndex}`} style={styles.bullet}>
                • {bullet}
              </Text>
            ))}
          </View>
        ))}
      </View>
      {resume.projects.length ? (
        <View>
          <Text style={styles.sectionTitle}>Projects</Text>
          {resume.projects.map((project, index) => (
            <View key={`project-${index}`} style={{ marginBottom: 10 }}>
              <Text>
                {project.name} • {project.url}
              </Text>
              <Text>{project.impact}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {resume.skills.length ? (
        <View>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.skills}>
            {resume.skills.map((skill) => (
              <Text key={skill} style={styles.skill}>
                • {skill}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
    </Page>
  </Document>
);
