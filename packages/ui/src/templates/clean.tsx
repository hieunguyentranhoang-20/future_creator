import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { TemplateRenderer } from './types';

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    fontFamily: 'Helvetica',
    color: '#0F172A'
  },
  header: {
    marginBottom: 16
  },
  name: {
    fontSize: 22,
    fontWeight: 700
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
    marginTop: 18,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: '#111827'
  },
  summary: {
    lineHeight: 1.4
  },
  experienceItem: {
    marginBottom: 10
  },
  experienceMeta: {
    fontSize: 10,
    color: '#475569',
    marginBottom: 4
  },
  bullet: {
    marginLeft: 10,
    marginBottom: 2
  },
  chipList: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  chip: {
    fontSize: 9,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#CBD5F5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 6,
    marginBottom: 4
  }
});

export const CleanTemplate: TemplateRenderer = ({ resume, paper = 'A4' }) => (
  <Document>
    <Page size={paper} style={styles.page}>
      <View style={styles.header}>
        <Text style={styles.name}>{resume.basics.name}</Text>
        <Text style={styles.title}>{resume.basics.title}</Text>
        <Text style={styles.contact}>
          {resume.basics.email} • {resume.basics.phone} • {resume.basics.location}
        </Text>
      </View>

      {resume.summary ? (
        <View>
          <Text style={styles.sectionTitle}>Profile</Text>
          <Text style={styles.summary}>{resume.summary}</Text>
        </View>
      ) : null}

      {resume.experience.length ? (
        <View>
          <Text style={styles.sectionTitle}>Experience</Text>
          {resume.experience.map((exp, index) => (
            <View key={`${exp.company}-${index}`} style={styles.experienceItem}>
              <Text>
                {exp.role} • {exp.company}
              </Text>
              <Text style={styles.experienceMeta}>
                {(exp.start ?? '').replace('-','/')} – {exp.end ?? 'Present'}
              </Text>
              {exp.bullets.map((bullet, bulletIndex) => (
                <Text key={`${bulletIndex}`} style={styles.bullet}>
                  • {bullet}
                </Text>
              ))}
              {exp.tech.length ? (
                <View style={styles.chipList}>
                  {exp.tech.map((tech) => (
                    <Text key={tech} style={styles.chip}>
                      {tech}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {resume.projects.length ? (
        <View>
          <Text style={styles.sectionTitle}>Projects</Text>
          {resume.projects.map((project, index) => (
            <View key={`${project.name}-${index}`} style={{ marginBottom: 8 }}>
              <Text>
                {project.name} • {project.url}
              </Text>
              {project.bullets.map((bullet, bulletIndex) => (
                <Text key={`${bulletIndex}`} style={styles.bullet}>
                  • {bullet}
                </Text>
              ))}
            </View>
          ))}
        </View>
      ) : null}

      {resume.education.length ? (
        <View>
          <Text style={styles.sectionTitle}>Education</Text>
          {resume.education.map((edu, index) => (
            <Text key={`${edu.school}-${index}`}>
              {edu.school} — {edu.degree} ({edu.start ?? '—'} – {edu.end ?? '—'})
            </Text>
          ))}
        </View>
      ) : null}

      {resume.skills.length ? (
        <View>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.chipList}>
            {resume.skills.map((skill) => (
              <Text key={skill} style={styles.chip}>
                {skill}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
    </Page>
  </Document>
);
